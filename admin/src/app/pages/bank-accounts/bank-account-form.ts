import { Component, inject, signal, output } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { BankAccountsService } from '../../services/bank-accounts.service';
import { lucideIcon } from '../../utils/lucide';
import { X, AlertCircle, LoaderCircle } from 'lucide';
import type { IconNode } from 'lucide';
import type { BankAccount } from '../../models';

@Component({
  selector: 'app-bank-account-form',
  imports: [FormsModule],
  templateUrl: './bank-account-form.html',
})
export class BankAccountFormComponent {
  readonly #service = inject(BankAccountsService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly closeIcon = this.#ic(X, 16);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);

  protected readonly saved = output<BankAccount>();
  protected readonly dismissed = output<void>();

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected bankName = '';
  protected accountHolder = '';
  protected accountNumber = '';
  protected editId: string | null = null;

  open(account?: BankAccount): void {
    this.error.set('');
    this.saving.set(false);
    this.editId = account?.id ?? null;
    this.bankName = account?.bankName ?? '';
    this.accountHolder = account?.accountHolder ?? '';
    this.accountNumber = account?.accountNumber ?? '';
  }

  async submit(): Promise<void> {
    this.saving.set(true);
    this.error.set('');

    try {
      if (this.editId) {
        const updated = await this.#service.update(this.editId, {
          bankName: this.bankName,
          accountHolder: this.accountHolder,
          accountNumber: this.accountNumber,
        });
        this.saved.emit(updated);
      } else {
        const created = await this.#service.create({
          bankName: this.bankName,
          accountHolder: this.accountHolder,
          accountNumber: this.accountNumber,
        });
        this.saved.emit(created);
      }
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'فشل حفظ الحساب المصرفي');
    } finally {
      this.saving.set(false);
    }
  }

  dismiss(): void {
    this.dismissed.emit();
  }
}
