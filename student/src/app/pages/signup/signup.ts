import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { getErrorMsg } from '../../utils/error';
import { BottomNav } from '../../layout/bottom-nav';

@Component({
  imports: [FormsModule, RouterLink, BottomNav],
  template: `
    <div class="min-h-dvh flex flex-col items-center justify-center p-4 pb-[4.5rem] md:pb-4 relative">
      <a routerLink="/" class="hidden md:flex absolute top-4 right-4 items-center rounded-lg hover:bg-[var(--color-surface-hover)] transition-colors p-1">
        <img src="logo.png" alt="وسيط" class="h-10 w-auto" />
      </a>
      <div class="card p-4 md:p-6 w-full max-w-sm">
        <div class="text-center mb-6">
          <div class="flex items-center justify-center mb-3">
            <img src="logo.png" alt="وسيط" class="h-12 w-auto" />
          </div>
          <h1 class="text-base font-semibold">إنشاء حساب</h1>
          <p class="text-sm text-[var(--color-text-tertiary)] mt-1">انضم إلى وسيط وابدأ رحلة التعلم</p>
        </div>

        @if (error()) {
          <div class="rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-2.5 mb-4">
            <p class="text-sm text-[var(--color-danger)]">{{ error() }}</p>
          </div>
        }

        <form (ngSubmit)="signup()" class="flex flex-col gap-4">
          <div>
            <label for="name" class="label">الاسم الكامل</label>
            <input id="name" type="text" [(ngModel)]="fullName" name="name" class="input" placeholder="محمد أحمد" />
          </div>
          <div>
            <label for="email" class="label">البريد الإلكتروني</label>
            <input id="email" type="email" required [(ngModel)]="email" name="email" class="input" placeholder="your@email.com" />
          </div>
          <div>
            <label for="password" class="label">كلمة المرور</label>
            <input id="password" type="password" required [(ngModel)]="password" name="password" class="input" placeholder="••••••••" />
          </div>

          <div class="border-t border-[var(--color-border)] pt-4">
            <label class="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" [(ngModel)]="agreeTerms" name="agreeTerms" class="mt-0.5 w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
              <span class="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                أوافق على
                <a routerLink="/terms" target="_blank" class="text-[var(--color-primary)] hover:underline">شروط الاستخدام</a>
                و
                <a routerLink="/privacy" target="_blank" class="text-[var(--color-primary)] hover:underline">سياسة الخصوصية</a>
              </span>
            </label>
          </div>

          <button type="submit" [disabled]="loading() || !agreeTerms" class="btn btn-primary w-full justify-center mt-2">
            @if (loading()) { <span class="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></span> }
            {{ loading() ? 'جارٍ...' : 'إنشاء الحساب' }}
          </button>
        </form>

        <p class="text-sm text-center text-[var(--color-text-tertiary)] mt-4">
          لديك حساب بالفعل؟
          <a routerLink="/login" class="link-primary">تسجيل الدخول</a>
        </p>
      </div>
    </div>
    <app-bottom-nav />
  `,
})
export class SignupPage {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #toast = inject(ToastService);

  protected fullName = '';
  protected email = '';
  protected password = '';
  protected agreeTerms = false;
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  async signup(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.#auth.signUp({ email: this.email, password: this.password, fullName: this.fullName || undefined, agreedToTerms: this.agreeTerms });
      this.#toast.show('تم إنشاء الحساب بنجاح', 'success');
      this.#router.navigateByUrl('/');
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }
}
