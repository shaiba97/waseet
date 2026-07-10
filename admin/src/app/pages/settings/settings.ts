import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { lucideIcon } from '../../utils/lucide';
import { Pen, Lock, BellRing } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-settings',
  template: `
    <div class="page-header">
      <div>
        <h1>الإعدادات</h1>
        <p>تكوين المنصة</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="card p-5">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-9 h-9 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
            <span class="text-[var(--color-primary-hover)]" [innerHTML]="generalIcon"></span>
          </div>
          <div>
            <p class="text-sm font-medium text-[var(--color-text)]">عام</p>
            <p class="text-xs text-[var(--color-text-tertiary)]">اسم المنصة، العلامة التجارية</p>
          </div>
        </div>
        <p class="text-xs text-[var(--color-text-tertiary)]">قريباً</p>
      </div>

      <div class="card p-5">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-9 h-9 rounded-lg bg-[var(--color-accent-subtle)] flex items-center justify-center shrink-0">
            <span class="text-[var(--color-accent)]" [innerHTML]="securityIcon"></span>
          </div>
          <div>
            <p class="text-sm font-medium text-[var(--color-text)]">الأمان</p>
            <p class="text-xs text-[var(--color-text-tertiary)]">سياسة كلمة المرور، المصادقة الثنائية</p>
          </div>
        </div>
        <p class="text-xs text-[var(--color-text-tertiary)]">قريباً</p>
      </div>

      <div class="card p-5">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-9 h-9 rounded-lg bg-[var(--color-warning-subtle)] flex items-center justify-center shrink-0">
            <span class="text-[var(--color-warning)]" [innerHTML]="notifIcon"></span>
          </div>
          <div>
            <p class="text-sm font-medium text-[var(--color-text)]">الإشعارات</p>
            <p class="text-xs text-[var(--color-text-tertiary)]">البريد الإلكتروني، التنبيهات</p>
          </div>
        </div>
        <p class="text-xs text-[var(--color-text-tertiary)]">قريباً</p>
      </div>
    </div>
  `,
})
export class SettingsPage {
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly generalIcon = this.#ic(Pen);
  protected readonly securityIcon = this.#ic(Lock);
  protected readonly notifIcon = this.#ic(BellRing);
}
