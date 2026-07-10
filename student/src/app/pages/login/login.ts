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
          <h1 class="text-base font-semibold">تسجيل الدخول</h1>
          <p class="text-sm text-[var(--color-text-tertiary)] mt-1">مرحباً بعودتك! سجل دخولك للبدء</p>
        </div>

        @if (error()) {
          <div class="rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-2.5 mb-4">
            <p class="text-sm text-[var(--color-danger)]">{{ error() }}</p>
          </div>
        }

        <form (ngSubmit)="login()" class="flex flex-col gap-4">
          <div>
            <label for="email" class="label">البريد الإلكتروني</label>
            <input id="email" type="email" required [(ngModel)]="email" name="email" class="input" placeholder="your@email.com" />
          </div>
          <div>
            <label for="password" class="label">كلمة المرور</label>
            <input id="password" type="password" required [(ngModel)]="password" name="password" class="input" placeholder="••••••••" />
          </div>
          <button type="submit" [disabled]="loading()" class="btn btn-primary w-full justify-center mt-2">
            @if (loading()) { <span class="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></span> }
            {{ loading() ? 'جارٍ...' : 'تسجيل الدخول' }}
          </button>
        </form>

        <p class="text-sm text-center text-[var(--color-text-tertiary)] mt-4">
          ليس لديك حساب؟
          <a routerLink="/signup" class="link-primary">إنشاء حساب</a>
        </p>
      </div>
    </div>
    <app-bottom-nav />
  `,
})
export class LoginPage {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #toast = inject(ToastService);

  protected email = '';
  protected password = '';
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  async login(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.#auth.signIn({ email: this.email, password: this.password });
      this.#toast.show('تم تسجيل الدخول بنجاح', 'success');
      this.#router.navigateByUrl('/');
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }
}
