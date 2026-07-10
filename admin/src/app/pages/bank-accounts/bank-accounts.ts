import { Component, inject, signal, viewChild, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { BankAccountsService } from '../../services/bank-accounts.service';
import { BankAccountFormComponent } from './bank-account-form';
import { lucideIcon } from '../../utils/lucide';
import { Landmark, Plus } from 'lucide';
import type { IconNode } from 'lucide';
import type { BankAccount } from '../../models';

@Component({
  selector: 'app-bank-accounts',
  imports: [DatePipe, BankAccountFormComponent],
  templateUrl: './bank-accounts.html',
})
export class BankAccountsPage implements OnInit, OnDestroy {
  readonly #service = inject(BankAccountsService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly icon = this.#ic(Landmark, 32);
  protected readonly plusIcon = this.#ic(Plus, 14);

  protected readonly form = viewChild(BankAccountFormComponent);
  protected readonly showForm = signal(false);

  protected readonly loading = signal(true);
  protected readonly accounts = signal<BankAccount[]>([]);

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      this.accounts.set(await this.#service.findAll());
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'bank-accounts') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected openNew(): void {
    this.showForm.set(true);
    this.form()?.open();
  }

  protected openEdit(account: BankAccount): void {
    this.showForm.set(true);
    this.form()?.open(account);
  }

  protected closeForm(): void {
    this.showForm.set(false);
  }

  protected onSaved(account: BankAccount): void {
    this.showForm.set(false);
    this.accounts.update(list => {
      const idx = list.findIndex(a => a.id === account.id);
      if (idx >= 0) {
        const copy = [...list];
        copy[idx] = account;
        return copy;
      }
      return [account, ...list];
    });
  }

  protected async deleteAccount(id: string): Promise<void> {
    if (!confirm('هل أنت متأكد من حذف هذا الحساب المصرفي؟')) return;
    try {
      await this.#service.remove(id);
      this.accounts.update(list => list.filter(a => a.id !== id));
    } catch { /* ignore */ }
  }
}
