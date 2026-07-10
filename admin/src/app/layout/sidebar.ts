import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { lucideIcon } from '../utils/lucide';
import { LayoutDashboard, BookOpen, FolderTree, Users, CheckCircle, Settings, LogOut, Wallet } from 'lucide';
import type { IconNode } from 'lucide';

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface NavItem {
  label: string;
  path: string;
  icon: SafeHtml;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="flex items-center gap-2.5 px-5 h-14 border-b border-[var(--color-border)] shrink-0">
      <img src="logo.png" alt="وسيط" class="h-8 w-auto" />
      <span class="text-[10px] font-medium text-[var(--color-text-tertiary)] bg-[var(--color-surface-2)] px-1.5 py-0.5 rounded me-auto">مشرف</span>
    </div>

    <nav class="flex-1 overflow-y-auto p-3 space-y-5" aria-label="القائمة الجانبية">
      @for (group of navGroups; track group.label) {
        <div>
          <p class="text-[10px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-widest px-2 mb-1.5">{{ group.label }}</p>
          <div class="space-y-0.5">
            @for (item of group.items; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="active"
                class="sidebar-link"
                [attr.aria-current]="isActive(item.path) ? 'page' : undefined"
              >
                <span [innerHTML]="item.icon"></span>
                <span>{{ item.label }}</span>
              </a>
            }
          </div>
        </div>
      }
    </nav>

    <div class="p-3 border-t border-[var(--color-border)] shrink-0">
      <button type="button" (click)="signOut()" class="sidebar-link w-full">
        <span [innerHTML]="signOutIcon"></span>
        <span>تسجيل الخروج</span>
      </button>
    </div>
  `,
  host: {
    'role': 'navigation',
    'aria-label': 'قائمة المشرف',
    'class': 'sidebar',
  },
})
export class Sidebar {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly navGroups: NavGroup[] = [
    {
      label: 'الرئيسية',
      items: [
        { label: 'لوحة التحكم', path: '/dashboard', icon: this.#ic(LayoutDashboard) },
        { label: 'الدورات', path: '/courses', icon: this.#ic(BookOpen) },
        { label: 'التصنيفات', path: '/categories', icon: this.#ic(FolderTree) },
        { label: 'المالية', path: '/financial', icon: this.#ic(Wallet) },
        { label: 'المستخدمون', path: '/users', icon: this.#ic(Users) },
        { label: 'التسجيلات', path: '/enrollments', icon: this.#ic(CheckCircle) },
      ],
    },
    {
      label: 'النظام',
      items: [
        { label: 'الإعدادات', path: '/settings', icon: this.#ic(Settings) },
      ],
    },
  ];

  protected readonly signOutIcon = this.#ic(LogOut);

  isActive(path: string): boolean {
    return this.#router.url.startsWith(path);
  }

  signOut(): void {
    this.#auth.signOut();
    this.#router.navigateByUrl('/login');
  }
}
