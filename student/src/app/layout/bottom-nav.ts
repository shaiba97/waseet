import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { lucideIcon } from '../utils/lucide';
import { Home, BookOpen, Bell, User } from 'lucide';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="fixed bottom-0 inset-x-0 z-40 bg-[var(--color-surface)] border-t border-[var(--color-border)] flex items-center justify-around safe-area-bottom md:hidden">
      <a routerLink="/home" routerLinkActive="text-[var(--color-primary)]" class="flex flex-col items-center gap-0.5 py-2 px-3 min-w-0 text-[var(--color-text-tertiary)] transition-colors no-underline active:scale-95 active:transition-transform active:duration-75" [class.text-[var(--color-primary)]!]="activeTab() === 'home'">
        <span class="w-5 h-5 flex items-center justify-center" [innerHTML]="homeIcon"></span>
        <span class="text-[10px] font-medium">الرئيسية</span>
      </a>
      <a routerLink="/my-learning" routerLinkActive="text-[var(--color-primary)]" class="flex flex-col items-center gap-0.5 py-2 px-3 min-w-0 text-[var(--color-text-tertiary)] transition-colors no-underline active:scale-95 active:transition-transform active:duration-75" [class.text-[var(--color-primary)]!]="activeTab() === 'my-learning'">
        <span class="w-5 h-5 flex items-center justify-center" [innerHTML]="myLearningIcon"></span>
        <span class="text-[10px] font-medium">كورساتي</span>
      </a>
      <button type="button" (click)="goNotifications()" class="flex flex-col items-center gap-0.5 py-2 px-3 min-w-0 text-[var(--color-text-tertiary)] transition-colors no-underline active:scale-95 active:transition-transform active:duration-75 bg-transparent border-0 cursor-pointer font-[inherit]" [class.text-[var(--color-primary)]!]="activeTab() === 'notifications'">
        <span class="w-5 h-5 flex items-center justify-center" [innerHTML]="bellIcon"></span>
        <span class="text-[10px] font-medium">الاشعارات</span>
      </button>
      @if (auth.isAuthenticated()) {
        <button type="button" (click)="goProfile()" class="flex flex-col items-center gap-0.5 py-2 px-3 min-w-0 text-[var(--color-text-tertiary)] transition-colors no-underline active:scale-95 active:transition-transform active:duration-75 bg-transparent border-0 cursor-pointer font-[inherit]">
          <div class="w-5 h-5 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-[10px] font-bold text-black shrink-0">
            {{ avatarInitial() }}
          </div>
          <span class="text-[10px] font-medium">الشخصية</span>
        </button>
      } @else {
        <a routerLink="/profile" routerLinkActive="text-[var(--color-primary)]" class="flex flex-col items-center gap-0.5 py-2 px-3 min-w-0 text-[var(--color-text-tertiary)] transition-colors no-underline active:scale-95 active:transition-transform active:duration-75" [class.text-[var(--color-primary)]!]="activeTab() === 'profile'">
          <span class="w-5 h-5 flex items-center justify-center" [innerHTML]="profileIcon"></span>
          <span class="text-[10px] font-medium">الشخصية</span>
        </a>
      }
    </nav>
  `,
  host: { 'class': 'block' },
})
export class BottomNav {
  readonly auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly homeIcon = this.#ic(Home, 18);
  protected readonly myLearningIcon = this.#ic(BookOpen, 18);
  protected readonly bellIcon = this.#ic(Bell, 18);
  protected readonly profileIcon = this.#ic(User, 18);

  protected activeTab(): string {
    if (typeof window === 'undefined') return '';
    const path = window.location.pathname;
    if (path.startsWith('/my-learning')) return 'my-learning';
    if (path.startsWith('/notifications')) return 'notifications';
    if (path.startsWith('/profile') || path.startsWith('/login') || path.startsWith('/signup')) return 'profile';
    return 'home';
  }

  protected avatarInitial(): string {
    const user = this.auth.user();
    return (user?.fullName || user?.email || 'و').charAt(0);
  }

  protected goNotifications(): void {
    if (this.auth.isAuthenticated()) {
      this.#router.navigateByUrl('/notifications');
    } else {
      this.#router.navigateByUrl('/login');
    }
  }

  protected goProfile(): void {
    this.#router.navigateByUrl('/profile');
  }
}
