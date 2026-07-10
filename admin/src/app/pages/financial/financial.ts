import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { lucideIcon } from '../../utils/lucide';
import { BadgeDollarSign, ClipboardCheck, Landmark, TrendingUp, ArrowLeftRight } from 'lucide';
import type { IconNode } from 'lucide';

interface Tab {
  label: string;
  path: string;
  icon: SafeHtml;
}

@Component({
  selector: 'app-financial',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1>المالية</h1>
    </div>

    <nav class="flex items-center gap-1 mb-6 border-b border-[var(--color-border)] pb-0" aria-label="تبويبات مالية">
      @for (tab of tabs; track tab.path) {
        <a
          [routerLink]="tab.path"
          routerLinkActive="active"
          class="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[var(--color-text-tertiary)] border-b-2 border-transparent hover:text-[var(--color-text)] transition-[color,border-color] duration-[var(--transition-fast)] -mb-[1px] [&.active]:text-[var(--color-primary)] [&.active]:border-[var(--color-primary)]"
        >
          <span [innerHTML]="tab.icon"></span>
          {{ tab.label }}
        </a>
      }
    </nav>

    <router-outlet />
  `,
  host: { 'class': 'p-6' },
})
export class FinancialPage {
  readonly #sanitizer = inject(DomSanitizer);
  readonly #router = inject(Router);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly tabs: Tab[] = [
    { label: 'خطط الاشتراك', path: '/financial/plans', icon: this.#ic(BadgeDollarSign, 16) },
    { label: 'سعر الصرف', path: '/financial/rates', icon: this.#ic(ArrowLeftRight, 16) },
    { label: 'الاشتراكات المعلقة', path: '/financial/pending', icon: this.#ic(ClipboardCheck, 16) },
    { label: 'الحسابات المصرفية', path: '/financial/accounts', icon: this.#ic(Landmark, 16) },
    { label: 'الأداء المالي', path: '/financial/revenue', icon: this.#ic(TrendingUp, 16) },
  ];
}
