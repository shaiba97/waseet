import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { io, type Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

const BASE = 'http://localhost:5000/v1';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body?: string;
  type: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

@Service()
export class NotificationsService {
  readonly #http = inject(HttpClient);
  readonly #auth = inject(AuthService);

  readonly notifications = signal<Notification[]>([]);
  readonly unreadCount = signal(0);
  readonly unread = signal<Notification[]>([]);

  #socket: Socket | null = null;
  #pollTimer: ReturnType<typeof setInterval> | null = null;

  async init(): Promise<void> {
    await this.fetch();
    this.#connectSocket();
    this.#startPolling();
  }

  #connectSocket(): void {
    const token = this.#auth.token;
    if (!token) return;
    this.#socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    const userId = this.#auth.currentUserId;
    if (!userId) return;
    this.#socket.on(`notification:${userId}`, (n: Notification) => {
      this.notifications.update(list => [n, ...list]);
      if (!n.read) this.unreadCount.update(c => c + 1);
    });
  }

  #startPolling(): void {
    this.#pollTimer = setInterval(() => this.fetch(), 15000);
  }

  async fetch(): Promise<void> {
    try {
      const [list, { count }] = await Promise.all([
        firstValueFrom(this.#http.get<Notification[]>(`${BASE}/notifications`)),
        firstValueFrom(this.#http.get<{ count: number }>(`${BASE}/notifications/unread-count`)),
      ]);
      this.notifications.set(list);
      this.unreadCount.set(count);
    } catch { /* ignore */ }
  }

  async markAsRead(id: string): Promise<void> {
    await firstValueFrom(this.#http.post(`${BASE}/notifications/${id}/read`, {}));
    this.notifications.update(list => list.map(n => n.id === id ? { ...n, read: true } : n));
    this.unreadCount.update(c => Math.max(0, c - 1));
  }

  async markAllAsRead(): Promise<void> {
    await firstValueFrom(this.#http.post(`${BASE}/notifications/read-all`, {}));
    this.notifications.update(list => list.map(n => ({ ...n, read: true })));
    this.unreadCount.set(0);
  }
}
