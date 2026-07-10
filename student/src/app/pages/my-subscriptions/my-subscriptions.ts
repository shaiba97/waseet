import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SubscriptionsService } from '../../services/subscriptions.service';
import type { Subscription, SubscriptionStatus } from '../../models/subscription.model';

@Component({
  imports: [DatePipe, RouterLink],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-6">
      <h1 class="text-lg font-semibold mb-6">اشتراكاتي</h1>

      @if (loading()) {
        <div class="space-y-2">
          @for (_ of [1,2,3]; track _) { <div class="skeleton h-16 rounded-lg"></div> }
        </div>
      } @else if (subscriptions().length === 0) {
        <div class="empty-state">
          <h3>لا يوجد اشتراكات</h3>
          <p>لم تقم بالاشتراك بعد في أي خطة</p>
          <a routerLink="/plans" class="btn btn-primary mt-3">تصفح الخطط</a>
        </div>
      } @else {
        <div class="space-y-2">
          @for (sub of subscriptions(); track sub.id) {
            <div class="card p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-sm font-semibold truncate">{{ sub.plan?.name }}</p>
                  <p class="text-xs text-[var(--color-text-tertiary)] mt-1">{{ sub.startDate | date }}</p>
                </div>
                <span [class]="'badge badge-' + statusColor(sub.status) + ' text-xs shrink-0'">{{ statusLabel(sub.status) }}</span>
              </div>
              @if (sub.rejectionReason) {
                <div class="mt-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-3 py-2">
                  <p class="text-xs text-[var(--color-danger)]">{{ sub.rejectionReason }}</p>
                </div>
              }
              @if (sub.paymentReference) {
                <p class="text-xs text-[var(--color-text-tertiary)] mt-2">رقم الحوالة: {{ sub.paymentReference }}</p>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MySubscriptionsPage implements OnDestroy {
  readonly #service = inject(SubscriptionsService);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);

  protected readonly loading = signal(true);
  protected readonly subscriptions = signal<Subscription[]>([]);

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.loading.set(false);
    }
  }

  async #init(): Promise<void> {
    try {
      this.subscriptions.set(await this.#service.getMySubscriptions());
    } catch { /* ignore */ } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'subscriptions') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected statusColor(status: SubscriptionStatus): string {
    switch (status) {
      case 'pending': return 'warning';
      case 'active': return 'success';
      case 'expired': return 'neutral';
      case 'cancelled': return 'danger';
      case 'cancellation-requested': return 'warning';
    }
  }

  protected statusLabel(status: SubscriptionStatus): string {
    switch (status) {
      case 'pending': return 'قيد المراجعة';
      case 'active': return 'مفعل';
      case 'expired': return 'منتهي';
      case 'cancelled': return 'ملغي';
      case 'cancellation-requested': return 'قيد الإلغاء';
    }
  }
}
