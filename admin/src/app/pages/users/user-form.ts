import { Component, inject, signal, output } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../services/users.service';
import { lucideIcon } from '../../utils/lucide';
import { X, AlertCircle, LoaderCircle } from 'lucide';
import type { IconNode } from 'lucide';
import type { User } from '../../models';

@Component({
  selector: 'app-user-form',
  imports: [FormsModule],
  templateUrl: './user-form.html',
})
export class UserFormComponent {
  readonly #users = inject(UsersService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly closeIcon = this.#ic(X, 16);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);

  protected readonly saved = output<User>();
  protected readonly dismissed = output<void>();

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected email = '';
  protected password = '';
  protected fullName = '';
  protected role = 'student';
  protected editId: string | null = null;

  open(user?: User): void {
    this.error.set('');
    this.saving.set(false);
    this.editId = user?.id ?? null;
    this.email = user?.email ?? '';
    this.password = '';
    this.fullName = user?.fullName ?? '';
    this.role = user?.role ?? 'student';
  }

  async submit(): Promise<void> {
    this.saving.set(true);
    this.error.set('');

    try {
      if (this.editId) {
        const updated = await this.#users.update(this.editId, {
          email: this.email,
          fullName: this.fullName,
          role: this.role,
        });
        this.saved.emit(updated);
      } else {
        const created = await this.#users.create({
          email: this.email,
          password: this.password,
          fullName: this.fullName || undefined,
          role: this.role,
        });
        this.saved.emit(created);
      }
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'فشل حفظ المستخدم');
    } finally {
      this.saving.set(false);
    }
  }

  dismiss(): void {
    this.dismissed.emit();
  }
}
