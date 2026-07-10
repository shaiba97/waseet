import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { AdminSubscriptionsService } from '../../services/admin-subscriptions.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { lucideIcon } from '../../utils/lucide';
import { ClipboardCheck, Ban } from 'lucide';
import type { IconNode } from 'lucide';
import type { Subscription } from '../../models';

type Tab = 'pending' | 'cancellations';

@Component({
  selector: 'app-pending-subscriptions',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './pending-subscriptions.html',
})
export class PendingSubscriptionsPage implements OnInit, OnDestroy {
  readonly #service = inject(AdminSubscriptionsService);
  readonly #ratesService = inject(CurrencyRatesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly pendingIcon = this.#ic(ClipboardCheck, 32);
  protected readonly cancelIcon = this.#ic(Ban, 32);

  protected readonly activeTab = signal<Tab>('pending');
  protected readonly loading = signal(true);
  protected readonly pending = signal<Subscription[]>([]);
  protected readonly cancellationRequests = signal<Subscription[]>([]);
  protected readonly sdgRate = signal(0);
  protected readonly processing = signal<string | null>(null);

  protected readonly receiptUrl = signal<string | null>(null);
  protected readonly rejectTarget = signal<Subscription | null>(null);
  protected readonly rejectReason = signal('');

  protected readonly cancelReviewTarget = signal<Subscription | null>(null);
  protected readonly cancelRefundReceipt = signal('');
  protected readonly cancelReviewError = signal('');

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  async ngOnInit(): Promise<void> {
    await this.#init();
  }

  async #init(): Promise<void> {
    try {
      const [pending, cancellations, rate] = await Promise.all([
        this.#service.findPending(),
        this.#service.getCancellationRequests(),
        this.#ratesService.findCurrent().catch(() => ({ usdToSdg: 0 })),
      ]);
      this.pending.set(pending);
      this.cancellationRequests.set(cancellations);
      this.sdgRate.set(rate.usdToSdg || 0);
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'subscriptions') {
      this.#init();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected async approve(id: string): Promise<void> {
    if (!confirm('هل تريد الموافقة على هذا الاشتراك؟')) return;
    this.processing.set(id);
    try {
      await this.#service.approve(id);
      this.pending.update(list => list.filter(s => s.id !== id));
    } catch { /* ignore */ }
    finally { this.processing.set(null); }
  }

  protected openReject(sub: Subscription): void {
    this.rejectTarget.set(sub);
    this.rejectReason.set('');
  }

  protected cancelReject(): void {
    this.rejectTarget.set(null);
    this.rejectReason.set('');
  }

  protected async confirmReject(): Promise<void> {
    const sub = this.rejectTarget();
    if (!sub) return;
    this.processing.set(sub.id);
    try {
      await this.#service.reject(sub.id, this.rejectReason().trim() || undefined);
      this.pending.update(list => list.filter(s => s.id !== sub.id));
      this.cancelReject();
    } catch { /* ignore */ }
    finally { this.processing.set(null); }
  }

  protected showReceipt(url: string): void {
    this.receiptUrl.set(url);
  }

  protected closeReceipt(): void {
    this.receiptUrl.set(null);
  }

  protected openCancelReview(sub: Subscription): void {
    this.cancelReviewTarget.set(sub);
    this.cancelRefundReceipt.set('');
    this.cancelReviewError.set('');
  }

  protected closeCancelReview(): void {
    this.cancelReviewTarget.set(null);
    this.cancelRefundReceipt.set('');
    this.cancelReviewError.set('');
  }

  protected onRefundReceiptSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.cancelRefundReceipt.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  protected async approveCancellation(): Promise<void> {
    const sub = this.cancelReviewTarget();
    if (!sub) return;
    this.processing.set(sub.id);
    this.cancelReviewError.set('');
    try {
      await this.#service.reviewCancellation(sub.id, true, this.cancelRefundReceipt() || undefined);
      this.cancellationRequests.update(list => list.filter(s => s.id !== sub.id));
      this.closeCancelReview();
    } catch (err: unknown) {
      this.cancelReviewError.set(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      this.processing.set(null);
    }
  }

  protected async rejectCancellation(): Promise<void> {
    const sub = this.cancelReviewTarget();
    if (!sub) return;
    this.processing.set(sub.id);
    this.cancelReviewError.set('');
    try {
      await this.#service.reviewCancellation(sub.id, false);
      this.cancellationRequests.update(list => list.filter(s => s.id !== sub.id));
      this.closeCancelReview();
    } catch (err: unknown) {
      this.cancelReviewError.set(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      this.processing.set(null);
    }
  }
}
