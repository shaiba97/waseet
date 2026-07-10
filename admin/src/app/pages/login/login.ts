import { Component, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { lucideIcon } from '../../utils/lucide';
import { AlertCircle, LoaderCircle } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class LoginPage {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);

  protected readonly isSignUp = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected email = '';
  protected password = '';

  toggleMode(): void {
    this.isSignUp.update(v => !v);
    this.error.set('');
  }

  async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      if (this.isSignUp()) {
        await this.#auth.signUp({ email: this.email, password: this.password });
      } else {
        await this.#auth.signIn({ email: this.email, password: this.password });
      }
      await this.#router.navigateByUrl('/dashboard');
    } catch (err: unknown) {
      if (err instanceof HttpErrorResponse) {
        const body = err.error;
        this.error.set(typeof body === 'object' && body !== null && 'message' in body ? String(body.message) : err.statusText || 'خطأ في الخادم');
      } else if (err instanceof Error) {
        this.error.set(err.message);
      } else {
        this.error.set('فشل المصادقة');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
