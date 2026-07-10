import { Service, inject } from '@angular/core';
import { io, type Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

interface EntityEvent {
  domain: string;
  action: 'created' | 'updated' | 'deleted';
  entityId: string;
}

@Service()
export class SocketReactivityService {
  readonly #auth = inject(AuthService);

  #socket: Socket | null = null;

  init(): void {
    const token = this.#auth.token;
    if (!token) return;
    this.#socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    this.#socket.on('entity:change', (event: EntityEvent) => this.#onEntityChange(event));
  }

  #onEntityChange(event: EntityEvent): void {
    window.dispatchEvent(new CustomEvent('entity:change', { detail: event }));
  }
}