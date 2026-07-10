import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { lucideIcon } from '../utils/lucide';
import {
  LayoutDashboard, BookOpen, Users, Wallet, MoreHorizontal,
  FolderTree, CheckCircle, Settings, LogOut, X,
} from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="bottom-nav" aria-label="التنقل السريع">
      <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="bottom-nav-item">
        <span class="bottom-nav-icon" [innerHTML]="dashboardIcon"></span>
        <span class="bottom-nav-label">الرئيسية</span>
      </a>
      <a routerLink="/courses" routerLinkActive="active" class="bottom-nav-item">
        <span class="bottom-nav-icon" [innerHTML]="coursesIcon"></span>
        <span class="bottom-nav-label">الدورات</span>
      </a>
      <a routerLink="/users" routerLinkActive="active" class="bottom-nav-item">
        <span class="bottom-nav-icon" [innerHTML]="usersIcon"></span>
        <span class="bottom-nav-label">المستخدمون</span>
      </a>
      <a routerLink="/financial" routerLinkActive="active" class="bottom-nav-item">
        <span class="bottom-nav-icon" [innerHTML]="financialIcon"></span>
        <span class="bottom-nav-label">المالية</span>
      </a>
      <button type="button" (click)="toggleMore()" class="bottom-nav-item" [class.active]="showMore" aria-label="المزيد">
        <span class="bottom-nav-icon" [innerHTML]="moreIcon"></span>
        <span class="bottom-nav-label">المزيد</span>
      </button>
    </nav>

    @if (showMore) {
      <div class="bottom-sheet-overlay" (click)="closeMore()" aria-hidden="true"></div>
      <div class="bottom-sheet" role="dialog" aria-label="القائمة" aria-modal="true">
        <div class="bottom-sheet-handle" aria-hidden="true"></div>
        <div class="bottom-sheet-header">
          <span class="text-sm font-semibold text-[var(--color-text)]">القائمة</span>
          <button type="button" (click)="closeMore()" class="btn btn-ghost btn-sm p-1" aria-label="إغلاق">
            <span [innerHTML]="closeIcon"></span>
          </button>
        </div>
        <div class="bottom-sheet-body">
          <a routerLink="/categories" class="bottom-sheet-item" (click)="closeMore()">
            <span class="bottom-sheet-item-icon" [innerHTML]="categoriesIcon"></span>
            التصنيفات
          </a>
          <a routerLink="/enrollments" class="bottom-sheet-item" (click)="closeMore()">
            <span class="bottom-sheet-item-icon" [innerHTML]="enrollmentsIcon"></span>
            التسجيلات
          </a>
          <a routerLink="/settings" class="bottom-sheet-item" (click)="closeMore()">
            <span class="bottom-sheet-item-icon" [innerHTML]="settingsIcon"></span>
            الإعدادات
          </a>
          <button type="button" class="bottom-sheet-item bottom-sheet-item-danger" (click)="signOut()">
            <span class="bottom-sheet-item-icon" [innerHTML]="signOutIcon"></span>
            تسجيل الخروج
          </button>
        </div>
      </div>
    }
  `,
  host: { 'class': 'block md:hidden' },
})
export class BottomNav {
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly dashboardIcon = this.#ic(LayoutDashboard, 18);
  protected readonly coursesIcon = this.#ic(BookOpen, 18);
  protected readonly usersIcon = this.#ic(Users, 18);
  protected readonly financialIcon = this.#ic(Wallet, 18);
  protected readonly moreIcon = this.#ic(MoreHorizontal, 18);
  protected readonly categoriesIcon = this.#ic(FolderTree, 16);
  protected readonly enrollmentsIcon = this.#ic(CheckCircle, 16);
  protected readonly settingsIcon = this.#ic(Settings, 16);
  protected readonly signOutIcon = this.#ic(LogOut, 16);
  protected readonly closeIcon = this.#ic(X, 16);

  protected showMore = false;

  protected toggleMore(): void {
    this.showMore = !this.showMore;
  }

  protected closeMore(): void {
    this.showMore = false;
  }

  protected signOut(): void {
    this.closeMore();
    this.#auth.signOut();
    this.#router.navigateByUrl('/login');
  }
}
