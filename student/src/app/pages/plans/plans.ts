import { Component, inject, signal, computed, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser, DatePipe, DecimalPipe } from '@angular/common';
import { SubscriptionsService } from '../../services/subscriptions.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { getErrorMsg } from '../../utils/error';
import type { SubscriptionPlan, Subscription, BankAccount } from '../../models/subscription.model';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-6">
      <h1 class="text-lg font-semibold mb-1">خطط الاشتراك</h1>
      <p class="text-sm text-[var(--color-text-tertiary)] mb-6">اختر الخطة المناسبة للوصول إلى جميع الدورات</p>

      @if (error()) {
        <div class="rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-2.5 mb-4">
          <p class="text-sm text-[var(--color-danger)]">{{ error() }}</p>
        </div>
      }

      @if (activeSub()) {
        <div class="card p-4 mb-6">
          <p class="text-sm font-semibold">الاشتراك الحالي</p>
          <p class="text-xs text-[var(--color-text-tertiary)] mt-1">
            {{ activeSub()?.plan?.name }} - ينتهي {{ activeSub()?.endDate | date }}
          </p>
        </div>
      }

      @if (loading()) {
        <div class="grid md:grid-cols-2 gap-4">
          @for (_ of [1,2]; track _) { <div class="skeleton h-48 rounded-lg"></div> }
        </div>
      } @else if (error()) {
        <div class="empty-state">
          <h3>حدث خطأ في تحميل البيانات</h3>
          <p>يرجى المحاولة مرة أخرى لاحقاً</p>
        </div>
      } @else if (plans().length === 0) {
        <div class="empty-state">
          <h3>لا توجد خطط متاحة حالياً</h3>
          <p>قريباً سنضيف المزيد من خطط الاشتراك</p>
        </div>
      } @else {
        <div class="grid md:grid-cols-2 gap-4">
          @for (plan of plans(); track plan.id) {
            <div class="card p-6 flex flex-col">
              <h2 class="text-base font-semibold mb-2">{{ plan.name }}</h2>
              <p class="text-2xl font-bold mb-1">{{ (plan.price * sdgRate()) | number:'1.2-2' }} ج.س.</p>
              <p class="text-sm text-[var(--color-text-tertiary)] mb-4">لمدة {{ plan.durationDays }} يوم</p>
              @if (isLoggedIn()) {
                <button type="button" (click)="selectPlan(plan)" class="btn btn-primary w-full justify-center mt-auto">
                  اشتراك
                </button>
              } @else {
                <a routerLink="/login" class="btn btn-primary w-full justify-center mt-auto no-underline">
                  سجل الدخول للاشتراك
                </a>
              }
            </div>
          }
        </div>

        @if (selectedPlan()) {
          <div class="mt-6 space-y-4">
            @if (bankAccounts().length) {
              <div class="card p-5">
                <h3 class="text-sm font-semibold mb-4">بيانات التحويل البنكي</h3>
                <div class="space-y-3">
                  <p class="text-sm font-medium">المبلغ: <span class="text-[var(--color-primary)]">{{ (selectedPlan()!.price * sdgRate()) | number:'1.2-2' }} ج.س.</span></p>
                  @for (bank of bankAccounts(); track bank.id) {
                    <div class="rounded-lg bg-[var(--color-surface-2)] p-3 text-sm leading-relaxed">
                      <p class="font-medium text-[var(--color-text)]">{{ bank.bankName }}</p>
                      <p class="text-[var(--color-text-secondary)] mt-1">المستفيد: {{ bank.accountHolder }}</p>
                      <p class="text-[var(--color-text-secondary)] mt-1 font-mono text-right">{{ bank.accountNumber }}</p>
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div class="skeleton h-28 rounded-lg"></div>
            }

            <div class="card p-5">
              <h3 class="text-sm font-semibold mb-3">تأكيد الاشتراك</h3>
              <div class="space-y-3">
                <input type="text" [value]="paymentRef()" (input)="paymentRef.set($any($event.target).value)" placeholder="رقم التحويل / الحوالة" class="input w-full" />
                <label class="flex items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] p-3 cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                  <input type="file" accept="image/*" (change)="onReceiptSelected($event)" class="hidden" />
                  @if (receiptFileName()) {
                    <span class="flex-1 text-sm truncate">{{ receiptFileName() }}</span>
                    <button type="button" (click)="removeReceipt($event)" class="text-xs text-[var(--color-danger)] hover:underline">حذف</button>
                  } @else {
                    <span class="flex-1 text-sm text-[var(--color-text-tertiary)]">إرفاق إيصال الدفع</span>
                  }
                </label>
                <button type="button" (click)="confirmPurchase()" [disabled]="purchasing() || !paymentRef().trim() || !receiptDataUrl()" class="btn btn-primary w-full justify-center">
                  {{ purchasing() ? 'جارٍ...' : 'تأكيد الاشتراك' }}
                </button>
              </div>
              <button type="button" (click)="cancelSelection()" class="text-xs text-[var(--color-text-tertiary)] mt-2 hover:underline">إلغاء</button>
            </div>
          </div>
        }
      }

      
    </div>
  `,
})
export class PlansPage implements OnDestroy {
  readonly #auth = inject(AuthService);
  readonly #service = inject(SubscriptionsService);
  readonly #ratesService = inject(CurrencyRatesService);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);

  protected readonly loading = signal(true);
  protected readonly purchasing = signal(false);
  protected readonly error = signal('');
  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly sdgRate = signal(0);
  protected readonly activeSub = signal<Subscription | null>(null);
  protected readonly bankAccounts = signal<BankAccount[]>([]);
  protected readonly selectedPlan = signal<SubscriptionPlan | null>(null);
  protected readonly paymentRef = signal('');
  protected readonly receiptDataUrl = signal('');
  protected readonly receiptFileName = signal('');
  protected readonly isLoggedIn = computed(() => this.#auth.isAuthenticated());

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
      const [plans, rate] = await Promise.all([
        this.#service.getPlans(),
        this.#ratesService.findCurrent(),
      ]);
      this.plans.set(plans);
      this.sdgRate.set(rate.usdToSdg || 0);
      if (this.#auth.isAuthenticated()) {
        try {
          const [active, bankAccounts] = await Promise.all([
            this.#service.checkActive(),
            this.#service.getBankAccounts(),
          ]);
          this.bankAccounts.set(bankAccounts);
          if (active.active && active.subscription) {
            this.activeSub.set(active.subscription);
          }
        } catch { /* ignore auth-dependent failures */ }
      }
    } catch {
      this.error.set('حدث خطأ في تحميل البيانات');
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'subscription-plans' || event.detail.domain === 'subscriptions' || event.detail.domain === 'currency-rates') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected selectPlan(plan: SubscriptionPlan): void {
    this.selectedPlan.set(plan);
    this.paymentRef.set('');
    this.receiptDataUrl.set('');
    this.receiptFileName.set('');
  }

  protected cancelSelection(): void {
    this.selectedPlan.set(null);
    this.paymentRef.set('');
    this.receiptDataUrl.set('');
    this.receiptFileName.set('');
  }

  protected onReceiptSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.receiptFileName.set(file.name);
    const reader = new FileReader();
    reader.onload = () => this.receiptDataUrl.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  protected removeReceipt(event: MouseEvent): void {
    event.stopPropagation();
    this.receiptDataUrl.set('');
    this.receiptFileName.set('');
  }

  protected async confirmPurchase(): Promise<void> {
    const plan = this.selectedPlan();
    const ref = this.paymentRef().trim();
    const receipt = this.receiptDataUrl();
    if (!plan || !ref || !receipt) return;

    this.purchasing.set(true);
    this.error.set('');
    try {
      await this.#service.purchase(plan.id, ref, receipt);
      this.cancelSelection();
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.purchasing.set(false);
    }
  }
}
