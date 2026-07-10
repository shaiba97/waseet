import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationsService } from '../services/notifications.service';
import { SocketReactivityService } from '../services/socket-reactivity.service';
import { lucideIcon } from '../utils/lucide';
import { Bell, ChevronDown, User, LogOut } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header class="h-14 flex items-center px-6 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div class="flex items-center justify-between w-full md:w-auto md:ms-auto gap-2">
        <div class="relative">
          <a routerLink="/notifications" class="btn btn-ghost btn-sm relative md:hidden" aria-label="الإشعارات">
            <span [innerHTML]="bellIcon"></span>
            @if (notifications.unreadCount() > 0) {
              <span class="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[var(--color-danger)] text-white text-[10px] font-bold flex items-center justify-center">{{ notifications.unreadCount() > 9 ? '9+' : notifications.unreadCount() }}</span>
            }
          </a>
          <button type="button" class="btn btn-ghost btn-sm relative max-md:hidden" aria-label="الإشعارات" (click)="toggleNotifications()">
            <span [innerHTML]="bellIcon"></span>
            @if (notifications.unreadCount() > 0) {
              <span class="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[var(--color-danger)] text-white text-[10px] font-bold flex items-center justify-center">{{ notifications.unreadCount() > 9 ? '9+' : notifications.unreadCount() }}</span>
            }
          </button>
          @if (showNotifications) {
            <div class="absolute top-full mt-1 w-80 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] z-50 shadow-lg" style="inset-inline-end: 0">
              <div class="flex items-center justify-between px-3 py-2 border-b border-[var(--color-border)]">
                <span class="text-sm font-semibold">الإشعارات</span>
                @if (notifications.unreadCount() > 0) {
                  <button (click)="notifications.markAllAsRead()" class="text-xs text-[var(--color-primary)] hover:underline">تحديد الكل كمقروء</button>
                }
              </div>
              <div class="max-h-80 overflow-y-auto">
                @if (notifications.notifications().length === 0) {
                  <div class="text-center py-8 text-sm text-[var(--color-text-tertiary)]">
                    <p>لا توجد إشعارات</p>
                  </div>
                }
                @for (n of notifications.notifications(); track n.id) {
                  <div class="px-3 py-2.5 border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer" [class.bg-[var(--color-primary)]/5]="!n.read" (click)="markRead(n)">
                    <div class="flex items-start gap-2">
                      <div class="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs" [class.bg-emerald-500/20]="n.type==='success'" [class.bg-red-500/20]="n.type==='error'" [class.bg-blue-500/20]="n.type==='info'" [class.bg-amber-500/20]="n.type==='warning'">
                        <svg class="w-3.5 h-3.5" [class.text-emerald-500]="n.type==='success'" [class.text-red-500]="n.type==='error'" [class.text-blue-500]="n.type==='info'" [class.text-amber-500]="n.type==='warning'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          @if (n.type === 'success') { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/> }
                          @else if (n.type === 'error') { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/> }
                          @else { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/> }
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-[var(--color-text)]">{{ n.title }}</p>
                        @if (n.body) {
                          <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5 line-clamp-2">{{ n.body }}</p>
                        }
                        <p class="text-[11px] text-[var(--color-text-tertiary)] mt-1">{{ timeAgo(n.createdAt) }}</p>
                      </div>
                    </div>
                  </div>
                }
              </div>
              @if (notifications.notifications().length > 0) {
                <a routerLink="/notifications" class="block px-3 py-2 text-xs text-center text-[var(--color-primary)] border-t border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors no-underline" (click)="showNotifications = false">
                  عرض الكل
                </a>
              }
            </div>
          }
        </div>

        <div class="relative">
          <button type="button" class="flex items-center gap-2 btn btn-ghost btn-sm" (click)="showProfile = !showProfile" aria-label="قائمة المستخدم" [attr.aria-expanded]="showProfile">
            <div class="w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-xs font-semibold">{{ userInitial() }}</div>
            <span class="hidden sm:inline text-sm text-[var(--color-text-secondary)]">{{ userName() }}</span>
            <span class="text-[var(--color-text-tertiary)]" [innerHTML]="chevronDownIcon"></span>
          </button>
          @if (showProfile) {
            <div class="absolute top-full mt-1 w-48 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] py-1 z-50" style="inset-inline-end: 0" (click)="showProfile = false">
              <a routerLink="/profile" class="flex items-center gap-2 w-full px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] transition-[background,color] duration-150 no-underline">
                <span [innerHTML]="userIcon"></span>
                الملف الشخصي
              </a>
              <button type="button" class="w-full text-start px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] transition-[background,color] duration-150" (click)="signOut()">
                <div class="flex items-center gap-2">
                  <span [innerHTML]="signOutIcon"></span>
                  تسجيل الخروج
                </div>
              </button>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  host: { 'class': 'block' },
})
export class Header {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  protected readonly notifications = inject(NotificationsService);
  readonly #socketReactivity = inject(SocketReactivityService);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly bellIcon = this.#ic(Bell);
  protected readonly chevronDownIcon = this.#ic(ChevronDown, 14);
  protected readonly userIcon = this.#ic(User, 14);
  protected readonly signOutIcon = this.#ic(LogOut, 14);

  protected showProfile = false;
  protected showNotifications = false;

  protected userName = (): string => {
    const token = this.#auth.token;
    if (!token) return '';
    try {
      const payload = JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
      return payload.fullName ?? payload.email ?? '';
    } catch { return ''; }
  };

  protected userInitial = (): string => (this.userName().charAt(0) || 'A').toUpperCase();

  protected timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return 'الآن';
    const min = Math.floor(sec / 60);
    if (min < 60) return `منذ ${min} دقيقة`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `منذ ${hrs} ساعة`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `منذ ${days} يوم`;
    return new Date(dateStr).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' });
  }

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.notifications.init();
      this.#socketReactivity.init();
    }
  }

  protected toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showProfile = false;
  }

  protected markRead(n: { id: string; read: boolean; link?: string }): void {
    if (!n.read) this.notifications.markAsRead(n.id);
    if (n.link) this.#router.navigateByUrl(n.link);
    this.showNotifications = false;
  }

  protected signOut(): void {
    this.#auth.signOut();
    this.#router.navigateByUrl('/login');
  }
}
