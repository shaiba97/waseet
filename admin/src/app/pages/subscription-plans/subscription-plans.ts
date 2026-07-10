import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { SubscriptionPlansService } from '../../services/subscription-plans.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { lucideIcon } from '../../utils/lucide';
import { formatDual } from '../../utils/currency';
import { Plus, DollarSign, CalendarDays, ToggleLeft, ToggleRight, Pencil, X, AlertCircle } from 'lucide';
import type { IconNode } from 'lucide';
import type { SubscriptionPlan, CreatePlanDto, UpdatePlanDto } from '../../models';

@Component({
  selector: 'app-subscription-plans',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './subscription-plans.html',
})
export class SubscriptionPlansPage implements OnInit, OnDestroy {
  readonly #service = inject(SubscriptionPlansService);
  readonly #ratesService = inject(CurrencyRatesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly plusIcon = this.#ic(Plus, 16);
  protected readonly dollarIcon = this.#ic(DollarSign, 16);
  protected readonly calendarIcon = this.#ic(CalendarDays, 16);
  protected readonly toggleOn = this.#ic(ToggleRight, 16);
  protected readonly toggleOff = this.#ic(ToggleLeft, 16);
  protected readonly pencilIcon = this.#ic(Pencil, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(AlertCircle, 14);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly rate = signal(0);
  protected readonly showModal = signal(false);
  protected readonly editId = signal<string | null>(null);

  protected dualPrice(plan: SubscriptionPlan) {
    const r = this.rate();
    return r > 0 ? formatDual(plan.price, r) : null;
  }

  protected formName = '';
  protected formDuration = 90;
  protected formPrice = 29.99;

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      const [plans, rate] = await Promise.all([
        this.#service.findAll(),
        this.#ratesService.findCurrent().catch(() => ({ usdToSdg: 0 })),
      ]);
      this.plans.set(plans);
      this.rate.set(rate.usdToSdg || 0);
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'subscription-plans' || event.detail.domain === 'currency-rates') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  openNew(): void {
    this.editId.set(null);
    this.formName = '';
    this.formDuration = 90;
    this.formPrice = 29.99;
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(plan: SubscriptionPlan): void {
    this.editId.set(plan.id);
    this.formName = plan.name;
    this.formDuration = plan.durationDays;
    this.formPrice = plan.price;
    this.error.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.error.set('');
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.error.set('');

    try {
      if (this.editId()) {
        const dto: UpdatePlanDto = {
          name: this.formName,
          durationDays: this.formDuration,
          price: this.formPrice,
          currency: 'USD',
        };
        const updated = await this.#service.update(this.editId()!, dto);
        this.plans.update(list => list.map(p => p.id === updated.id ? updated : p));
      } else {
        const dto: CreatePlanDto = {
          name: this.formName,
          durationDays: this.formDuration,
          price: this.formPrice,
          currency: 'USD',
        };
        const created = await this.#service.create(dto);
        this.plans.update(list => [...list, created]);
      }
      this.showModal.set(false);
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'فشل حفظ الخطة');
    } finally {
      this.saving.set(false);
    }
  }

  async toggleActive(plan: SubscriptionPlan): Promise<void> {
    try {
      const updated = await this.#service.update(plan.id, { active: !plan.active });
      this.plans.update(list => list.map(p => p.id === updated.id ? updated : p));
    } catch { /* ignore */ }
  }
}
