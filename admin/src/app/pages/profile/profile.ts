import { Component, inject, signal, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { UsersService } from '../../services/users.service';
import { lucideIcon } from '../../utils/lucide';
import { LoaderCircle, AlertCircle, Save } from 'lucide';
import type { IconNode } from 'lucide';
import type { User } from '../../models';

@Component({
  selector: 'app-profile',
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page-header">
      <div>
        <h1>الملف الشخصي</h1>
        <p>عرض وتحديث معلومات حسابك</p>
      </div>
    </div>

    @if (loading()) {
      <div class="flex items-center justify-center py-20">
        <span class="animate-spin text-[var(--color-text-tertiary)]" [innerHTML]="spinnerIcon"></span>
      </div>
    } @else if (error()) {
      <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3">
        <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
        <span class="text-[var(--color-danger)] text-sm">{{ error() }}</span>
      </div>
    } @else {
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-1">
          <div class="card p-6 flex flex-col items-center text-center">
            <div class="w-20 h-20 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-2xl font-bold mb-4">
              {{ userInitial() }}
            </div>
            <h2 class="text-base font-semibold text-[var(--color-text)]">{{ profile()?.fullName || profile()?.email }}</h2>
            <p class="text-sm text-[var(--color-text-tertiary)] mt-0.5">{{ profile()?.email }}</p>
            <span class="badge mt-3" [class.badge-primary]="profile()?.role === 'admin'" [class.badge-neutral]="profile()?.role !== 'admin'">
              {{ roleLabel() }}
            </span>
            <p class="text-xs text-[var(--color-text-tertiary)] mt-4">
              عضو منذ {{ (profile()?.createdAt | date) || '–' }}
            </p>
          </div>
        </div>

        <div class="lg:col-span-2">
          <div class="card p-6">
            <h3 class="text-sm font-semibold text-[var(--color-text)] mb-4">تعديل الملف الشخصي</h3>

            @if (saveError()) {
              <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3 mb-4">
                <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
                <span class="text-[var(--color-danger)] text-sm">{{ saveError() }}</span>
              </div>
            }

            @if (saveSuccess()) {
              <div class="flex items-center gap-2 rounded-lg bg-[var(--color-success-subtle)] border border-[var(--color-success)]/20 px-4 py-3 mb-4">
                <span class="text-[var(--color-success)] text-sm">تم حفظ التغييرات بنجاح</span>
              </div>
            }

            <form (ngSubmit)="saveProfile()" class="space-y-4">
              <div>
                <label for="fullName" class="label">الاسم الكامل</label>
                <input id="fullName" type="text" [(ngModel)]="fullName" name="fullName" class="input" placeholder="الاسم الكامل" />
              </div>

              <div>
                <label for="profileEmail" class="label">البريد الإلكتروني</label>
                <input id="profileEmail" type="email" [(ngModel)]="email" name="email" class="input" placeholder="البريد الإلكتروني" />
              </div>

              <div class="flex items-center gap-3 pt-2">
                <button type="submit" [disabled]="saving()" class="btn btn-primary">
                  @if (saving()) {
                    <span class="animate-spin" [innerHTML]="spinnerIcon"></span>
                  }
                  <span [innerHTML]="saveIcon"></span>
                  {{ saving() ? 'جارٍ الحفظ' : 'حفظ التغييرات' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProfilePage implements OnInit {
  readonly #users = inject(UsersService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly spinnerIcon = this.#ic(LoaderCircle, 16);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly saveIcon = this.#ic(Save, 14);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly saveError = signal('');
  protected readonly saveSuccess = signal(false);
  protected readonly profile = signal<User | null>(null);

  protected fullName = '';
  protected email = '';

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.#users.getProfile();
      this.profile.set(user);
      this.fullName = user.fullName ?? '';
      this.email = user.email;
    } catch {
      this.error.set('فشل تحميل الملف الشخصي');
    } finally {
      this.loading.set(false);
    }
  }

  protected userInitial(): string {
    const name = this.profile()?.fullName || this.profile()?.email || '';
    return name.charAt(0).toUpperCase();
  }

  protected roleLabel(): string {
    const role = this.profile()?.role || 'student';
    const labels: Record<string, string> = { student: 'طالب', admin: 'مشرف' };
    return labels[role] || role;
  }

  async saveProfile(): Promise<void> {
    this.saving.set(true);
    this.saveError.set('');
    this.saveSuccess.set(false);

    try {
      const updated = await this.#users.updateProfile({
        email: this.email || undefined,
        fullName: this.fullName || undefined,
      });
      this.profile.set(updated);
      this.saveSuccess.set(true);
    } catch {
      this.saveError.set('فشل حفظ التغييرات');
    } finally {
      this.saving.set(false);
    }
  }
}
