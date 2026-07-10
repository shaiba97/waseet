import { Component, inject, signal, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { CurrencyRatesService, CurrencyRate } from '../../services/currency-rates.service';
import { lucideIcon } from '../../utils/lucide';
import { DollarSign, BadgePercent, History, ArrowLeftRight, LoaderCircle } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-currency-rate',
  imports: [FormsModule, DatePipe, DecimalPipe],
  template: `
    <div class="mb-6">
      <h2 class="text-sm font-semibold text-[var(--color-text)] mb-1">سعر الصرف</h2>
      <p class="text-xs text-[var(--color-text-tertiary)]">إدارة سعر صرف الدولار مقابل الجنيه السوداني</p>
    </div>

    @if (loading()) {
      <div class="flex items-center justify-center py-16">
        <span class="animate-spin text-[var(--color-text-tertiary)]" [innerHTML]="spinnerIcon"></span>
      </div>
    } @else {
      <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-6 mb-6">
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-xl bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
            <span class="text-[var(--color-primary-hover)]" [innerHTML]="dollarIcon"></span>
          </div>
          <div>
            <p class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">السعر الحالي</p>
            <p class="text-2xl font-bold text-[var(--color-text)]">
              1 USD = <span class="text-[var(--color-primary)]">{{ currentRate().usdToSdg || '–' | number:'1.2-2' }}</span> SDG
            </p>
            @if (currentRate().id) {
              <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">آخر تحديث: {{ currentRate().createdAt | date:'medium' }}</p>
            } @else {
              <p class="text-xs text-[var(--color-warning)] mt-0.5">لم يتم تعيين سعر صرف بعد</p>
            }
          </div>
        </div>

        @if (saveError()) {
          <div class="rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-2.5 mb-4">
            <p class="text-sm text-[var(--color-danger)]">{{ saveError() }}</p>
          </div>
        }

        <form (ngSubmit)="save()" class="flex items-end gap-3">
          <div class="flex-1 max-w-xs">
            <label for="newRate" class="label">تحديث السعر</label>
            <div class="flex items-center gap-2">
              <span class="text-sm text-[var(--color-text-tertiary)]">1 USD =</span>
              <input id="newRate" type="number" step="1" min="1" required [(ngModel)]="newRateValue" name="newRate" class="input flex-1" placeholder="مثال: 1500" />
              <span class="text-sm text-[var(--color-text-tertiary)]">SDG</span>
            </div>
          </div>
          <button type="submit" [disabled]="saving() || !newRateValue()" class="btn btn-primary">
            <span [innerHTML]="updateIcon"></span>
            {{ saving() ? 'جارٍ الحفظ...' : 'تحديث السعر' }}
          </button>
        </form>
      </div>

      <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]">
        <div class="flex items-center gap-3 px-6 pt-5 pb-4">
          <span class="text-[var(--color-text-tertiary)]" [innerHTML]="historyIcon"></span>
          <h3 class="text-sm font-semibold text-[var(--color-text)]">سجل التغييرات</h3>
        </div>

        @if (history().length === 0) {
          <div class="px-6 pb-6 text-sm text-[var(--color-text-tertiary)]">لا توجد تغييرات سابقة</div>
        } @else {
          <div class="overflow-x-auto px-6 pb-6">
            <table class="w-full">
              <thead>
                <tr>
                  <th class="text-start text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">التاريخ</th>
                  <th class="text-end text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">السعر (USD → SDG)</th>
                  <th class="text-end text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">الحالة</th>
                </tr>
              </thead>
              <tbody>
                @for (rate of history(); track rate.id) {
                  <tr class="border-b border-[var(--color-border)] last:border-b-0">
                    <td class="px-3 py-2.5 text-sm text-[var(--color-text)]">{{ rate.createdAt | date:'medium' }}</td>
                    <td class="px-3 py-2.5 text-sm text-[var(--color-text)] text-end font-medium font-mono">
                      1 USD = {{ rate.usdToSdg | number:'1.2-2' }} SDG
                    </td>
                    <td class="px-3 py-2.5 text-sm text-end">
                      <span class="badge" [class.badge-success]="rate.active" [class.badge-neutral]="!rate.active">
                        {{ rate.active ? 'حالي' : 'سابق' }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }
  `,
  host: { 'class': 'block' },
})
export class CurrencyRatePage implements OnInit {
  readonly #service = inject(CurrencyRatesService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly dollarIcon = this.#ic(DollarSign, 20);
  protected readonly updateIcon = this.#ic(ArrowLeftRight, 14);
  protected readonly historyIcon = this.#ic(History, 16);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 16);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly currentRate = signal<CurrencyRate>({ id: null, usdToSdg: 0, active: false, createdAt: '' });
  protected readonly history = signal<CurrencyRate[]>([]);
  protected readonly newRateValue = signal(0);

  async ngOnInit(): Promise<void> {
    try {
      const [current, all] = await Promise.all([
        this.#service.findCurrent(),
        this.#service.findAll(),
      ]);
      this.currentRate.set(current);
      this.history.set(all);
      this.newRateValue.set(current.usdToSdg || 0);
    } finally {
      this.loading.set(false);
    }
  }

  async save(): Promise<void> {
    const value = this.newRateValue();
    if (!value || value <= 0) return;
    this.saving.set(true);
    this.saveError.set('');
    try {
      const created = await this.#service.create(value);
      this.currentRate.set(created);
      this.history.update(list => [created, ...list]);
    } catch (err: unknown) {
      this.saveError.set(err instanceof Error ? err.message : 'فشل حفظ السعر');
    } finally {
      this.saving.set(false);
    }
  }
}
