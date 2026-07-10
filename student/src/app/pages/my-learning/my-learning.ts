import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { EnrollmentsService } from '../../services/enrollments.service';
import { ProgressService } from '../../services/progress.service';
import { lucideIcon } from '../../utils/lucide';
import { BookOpen, Play, GraduationCap } from 'lucide';
import type { IconNode } from 'lucide';
import type { Enrollment } from '../../models';

@Component({
  imports: [RouterLink],
  template: `
    <div class="max-w-5xl mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-lg font-semibold mb-1">دروسي</h1>
        <p class="text-sm text-[var(--color-text-tertiary)]">{{ enrollments().length }} دورة مسجل فيها</p>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">@for (_ of [1,2,3]; track _) { <div class="skeleton h-32 rounded-lg"></div> }</div>
      } @else if (enrollments().length === 0) {
        <div class="empty-state">
          <span [innerHTML]="bookIcon"></span>
          <h3>لم تسجل في أي دورة بعد</h3>
          <p>تصفح الدورات المتاحة وسجل في ما يناسبك</p>
          <a routerLink="/courses" class="btn btn-primary mt-4">تصفح الدورات</a>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (enrollment of enrollments(); track enrollment.id) {
            <div class="card p-4">
              <div class="flex items-start gap-3 mb-3">
                <div class="w-12 h-12 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-primary)]" [innerHTML]="bookOpenIcon"></span>
                </div>
                <div class="min-w-0 flex-1">
                  <h3 class="text-sm font-semibold mb-0.5">{{ enrollment.course?.title }}</h3>
                  @if (enrollment.course?.subtitle) {
                    <p class="text-xs text-[var(--color-text-tertiary)] truncate">{{ enrollment.course!.subtitle }}</p>
                  }
                </div>
              </div>

              @if (courseProgress()[enrollment.courseId] !== undefined) {
                <div class="mb-2">
                  <div class="flex items-center justify-between text-xs text-[var(--color-text-tertiary)] mb-1">
                    <span>{{ courseProgress()[enrollment.courseId].percentage }}%</span>
                    <span>{{ courseProgress()[enrollment.courseId].completedLessons }}/{{ courseProgress()[enrollment.courseId].totalLessons }} درس</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-bar-fill" [style.width.%]="courseProgress()[enrollment.courseId].percentage"></div>
                  </div>
                </div>
              } @else {
                <div class="text-xs text-[var(--color-text-tertiary)] mb-2">لم تبدأ بعد</div>
              }

              <a [routerLink]="['/courses', enrollment.courseId, 'learn']" class="btn btn-primary btn-sm w-full justify-center mt-1">
                <span [innerHTML]="playIcon"></span>
                أكمل التعلم
              </a>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyLearningPage implements OnDestroy {
  readonly #enrollments = inject(EnrollmentsService);
  readonly #progress = inject(ProgressService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly bookIcon = this.#ic(GraduationCap, 32);
  protected readonly bookOpenIcon = this.#ic(BookOpen, 20);
  protected readonly playIcon = this.#ic(Play, 14);

  protected readonly loading = signal(true);
  protected readonly enrollments = signal<Enrollment[]>([]);
  protected readonly courseProgress = signal<Record<string, { percentage: number; completedLessons: number; totalLessons: number }>>({});

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.loading.set(false);
    }
  }

  async #init(): Promise<void> {
    try {
      const list = await this.#enrollments.getMyEnrollments();
      this.enrollments.set(list);

      for (const e of list) {
        try {
          const p = await this.#progress.getCourseProgress(e.courseId);
          this.courseProgress.update(m => ({ ...m, [e.courseId]: p }));
        } catch { /* ignore */ }
      }
    } catch { /* ignore */ } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'enrollments' || event.detail.domain === 'progress') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }
}
