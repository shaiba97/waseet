import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NotificationsService } from '../../services/notifications.service';
import { lucideIcon } from '../../utils/lucide';
import { CheckCheck, Bell } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  template: `
    <div class="max-w-3xl mx-auto px-4 py-6">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-lg font-bold text-[var(--color-text)]">الإشعارات</h1>
          <p class="text-sm text-[var(--color-text-tertiary)] mt-0.5">جميع الإشعارات والإشعارات الحديثة</p>
        </div>
        @if (notifications.unreadCount() > 0) {
          <button type="button" (click)="notifications.markAllAsRead()" class="btn btn-ghost btn-sm gap-1">
            <span [innerHTML]="checkCheckIcon"></span>
            <span class="hidden sm:inline">تحديد الكل كمقروء</span>
          </button>
        }
      </div>

      @if (notifications.notifications().length === 0) {
        <div class="empty-state">
          <span [innerHTML]="bellIcon"></span>
          <h3>لا توجد إشعارات</h3>
          <p>ستظهر الإشعارات هنا عند ورودها</p>
        </div>
      } @else {
        <div class="space-y-2">
          @for (n of notifications.notifications(); track n.id) {
            <div class="card p-4 cursor-pointer transition-all duration-150 active:scale-[0.99]"
              [class.ring-1]="!n.read"
              [class.ring-[var(--color-primary)]/20]="!n.read"
              [class.bg-[var(--color-primary)]/[0.03]]="!n.read"
              (click)="markRead(n)">
              <div class="flex items-start gap-3">
                <div class="w-9 h-9 rounded-full shrink-0 flex items-center justify-center"
                  [class.bg-emerald-500/15]="n.type==='success'" [class.text-emerald-500]="n.type==='success'"
                  [class.bg-red-500/15]="n.type==='error'" [class.text-red-500]="n.type==='error'"
                  [class.bg-blue-500/15]="n.type==='info'" [class.text-blue-500]="n.type==='info'"
                  [class.bg-amber-500/15]="n.type==='warning'" [class.text-amber-500]="n.type==='warning'">
                  <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    @if (n.type === 'success') { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/> }
                    @else if (n.type === 'error') { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/> }
                    @else { <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/> }
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="text-sm" [class.font-medium]="n.read" [class.font-semibold]="!n.read" [class.text-[var(--color-text)]]="!n.read" [class.text-[var(--color-text-secondary)]]="n.read">{{ n.title }}</p>
                      @if (n.body) {
                        <p class="text-sm text-[var(--color-text-tertiary)] mt-0.5 leading-relaxed">{{ n.body }}</p>
                      }
                    </div>
                    @if (!n.read) {
                      <span class="w-2 h-2 rounded-full bg-[var(--color-primary)] shrink-0 mt-2"></span>
                    }
                  </div>
                  <p class="text-xs text-[var(--color-text-tertiary)] mt-2">{{ timeAgo(n.createdAt) }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class NotificationsPage {
  protected readonly notifications = inject(NotificationsService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #router = inject(Router);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly checkCheckIcon = this.#ic(CheckCheck, 14);
  protected readonly bellIcon = this.#ic(Bell, 32);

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

  protected markRead(n: { id: string; read: boolean; link?: string }): void {
    if (!n.read) this.notifications.markAsRead(n.id);
    if (n.link) this.#router.navigateByUrl(n.link);
  }
}
