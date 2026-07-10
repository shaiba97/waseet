import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DecimalPipe } from '@angular/common';
import { FinancialAnalyticsService } from '../../services/financial-analytics.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { lucideIcon } from '../../utils/lucide';
import { DollarSign, CreditCard, Clock, TrendingUp, LoaderCircle } from 'lucide';
import type { IconNode } from 'lucide';

type Period = 'day' | 'week' | 'month' | 'quarter' | 'half-year' | 'year';

@Component({
  selector: 'app-financial-revenue',
  imports: [DecimalPipe],
  template: `
    <div class="mb-6">
      <h2 class="text-sm font-semibold text-[var(--color-text)] mb-1">الأداء المالي</h2>
      <p class="text-xs text-[var(--color-text-tertiary)]">تتبع الإيرادات والأداء المالي للمنصة</p>
    </div>

    @if (loading()) {
      <div class="flex items-center justify-center py-20">
        <span class="animate-spin text-[var(--color-text-tertiary)]" [innerHTML]="spinnerIcon"></span>
      </div>
    } @else { @let summary = revenueSummary();
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
              <span class="text-[var(--color-primary-hover)]" [innerHTML]="dollarIcon"></span>
            </div>
            <p class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">إجمالي الإيرادات</p>
          </div>
          <p class="text-2xl font-bold text-[var(--color-text)]">{{ summary?.totalRevenue | number:'1.2-2' }} $</p>
          @if (sdgRate()) {
            <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">{{ (summary?.totalRevenue * sdgRate()) | number:'1.2-2' }} ج.س.</p>
          }
        </div>
        <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-[var(--color-accent-subtle)] flex items-center justify-center shrink-0">
              <span class="text-[var(--color-accent)]" [innerHTML]="trendingIcon"></span>
            </div>
            <p class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">هذا الشهر</p>
          </div>
          <p class="text-2xl font-bold text-[var(--color-text)]">{{ summary?.monthRevenue | number:'1.2-2' }} $</p>
          @if (sdgRate()) {
            <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">{{ (summary?.monthRevenue * sdgRate()) | number:'1.2-2' }} ج.س.</p>
          }
        </div>
        <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-[var(--color-success-subtle)] flex items-center justify-center shrink-0">
              <span class="text-[var(--color-success)]" [innerHTML]="creditCardIcon"></span>
            </div>
            <p class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">اشتراكات نشطة</p>
          </div>
          <p class="text-2xl font-bold text-[var(--color-text)]">{{ summary?.activeSubscriptions }}</p>
        </div>
        <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-lg bg-[var(--color-warning-subtle)] flex items-center justify-center shrink-0">
              <span class="text-[var(--color-warning)]" [innerHTML]="clockIcon"></span>
            </div>
            <p class="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">معلقة</p>
          </div>
          <p class="text-2xl font-bold text-[var(--color-text)]">{{ summary?.pendingSubscriptions }}</p>
        </div>
      </div>

      <div class="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]">
        <div class="flex items-center justify-between px-6 pt-5 pb-4">
          <h3 class="text-sm font-semibold text-[var(--color-text)]">الإيرادات حسب الفترة</h3>
          <div class="flex items-center gap-1 rounded-lg bg-[var(--color-surface-2)] p-0.5">
            @for (p of periods; track p.value) {
              <button
                type="button"
                class="px-2.5 py-1.5 text-xs font-medium rounded-md transition-all duration-150"
                [style.background]="selectedPeriod() === p.value ? 'var(--color-primary)' : 'transparent'"
                [style.color]="selectedPeriod() === p.value ? '#fff' : 'var(--color-text-tertiary)'"
                (click)="loadPeriod(p.value)"
              >{{ p.label }}</button>
            }
          </div>
        </div>

        @if (periodLoading()) {
          <div class="flex items-center justify-center py-16">
            <span class="animate-spin text-[var(--color-text-tertiary)]" [innerHTML]="spinnerIcon"></span>
          </div>
        } @else { @let pd = periodData();
          <div class="px-6 pb-2 flex items-center gap-6">
            <div>
              <p class="text-xs text-[var(--color-text-tertiary)]">إجمالي الفترة</p>
              <p class="text-lg font-bold text-[var(--color-text)]">{{ pd?.totalRevenue | number:'1.2-2' }} $</p>
              @if (sdgRate()) {
                <p class="text-xs text-[var(--color-text-tertiary)]">{{ (pd?.totalRevenue * sdgRate()) | number:'1.2-2' }} ج.س.</p>
              }
            </div>
            <div>
              <p class="text-xs text-[var(--color-text-tertiary)]">عدد الاشتراكات</p>
              <p class="text-lg font-bold text-[var(--color-text)]">{{ pd?.totalSubscriptions }}</p>
            </div>
          </div>

          @if (pd?.data?.length === 0) {
            <div class="px-6 pb-6 text-sm text-[var(--color-text-tertiary)]">لا توجد بيانات للفترة المحددة</div>
          } @else {
            <div class="overflow-x-auto px-6 pb-6">
              <table class="w-full">
                <thead>
                  <tr>
                    <th class="text-start text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">الفترة</th>
                    <th class="text-end text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">الإيرادات</th>
                    <th class="text-end text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">الاشتراكات</th>
                    <th class="text-end text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider px-3 py-2 border-b border-[var(--color-border)]">المتوسط</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of pd?.data; track row.period) {
                    <tr class="border-b border-[var(--color-border)] last:border-b-0">
                      <td class="px-3 py-2.5 text-sm text-[var(--color-text)]">{{ row.period }}</td>
                      <td class="px-3 py-2.5 text-sm text-[var(--color-text)] text-end font-medium">
                        {{ row.revenue | number:'1.2-2' }} $
                        @if (sdgRate()) {
                          <br><span class="text-xs text-[var(--color-text-tertiary)]">{{ (row.revenue * sdgRate()) | number:'1.2-2' }} ج.س.</span>
                        }
                      </td>
                      <td class="px-3 py-2.5 text-sm text-[var(--color-text-secondary)] text-end">{{ row.count }}</td>
                      <td class="px-3 py-2.5 text-sm text-[var(--color-text-secondary)] text-end">
                        {{ row.count > 0 ? ((row.revenue / row.count) | number:'1.2-2') : '–' }} $
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </div>
    }
  `,
  host: { 'class': 'block' },
})
export class FinancialRevenuePage implements OnInit {
  readonly #analytics = inject(FinancialAnalyticsService);
  readonly #ratesService = inject(CurrencyRatesService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly dollarIcon = this.#ic(DollarSign, 16);
  protected readonly trendingIcon = this.#ic(TrendingUp, 16);
  protected readonly creditCardIcon = this.#ic(CreditCard, 16);
  protected readonly clockIcon = this.#ic(Clock, 16);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 16);

  protected readonly loading = signal(true);
  protected readonly periodLoading = signal(false);
  protected readonly revenueSummary = signal<any>(null);
  protected readonly periodData = signal<any>(null);
  protected readonly sdgRate = signal(0);
  protected readonly selectedPeriod = signal<Period>('month');

  protected readonly periods: { label: string; value: Period }[] = [
    { label: 'يوم', value: 'day' },
    { label: 'أسبوع', value: 'week' },
    { label: 'شهر', value: 'month' },
    { label: 'ربع سنوي', value: 'quarter' },
    { label: 'نصف سنوي', value: 'half-year' },
    { label: 'سنوي', value: 'year' },
  ];

  async ngOnInit(): Promise<void> {
    try {
      const [summary, rate] = await Promise.all([
        this.#analytics.getSummary(),
        this.#ratesService.findCurrent().catch(() => ({ usdToSdg: 0 })),
      ]);
      this.revenueSummary.set(summary);
      this.sdgRate.set(rate.usdToSdg || 0);
    } finally {
      this.loading.set(false);
    }
    this.loadPeriod('month');
  }

  protected async loadPeriod(period: Period): Promise<void> {
    this.selectedPeriod.set(period);
    this.periodLoading.set(true);
    try {
      const data = await this.#analytics.getByPeriod(period);
      this.periodData.set(data);
    } finally {
      this.periodLoading.set(false);
    }
  }
}
