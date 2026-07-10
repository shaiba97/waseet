import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
import { SubscriptionsService } from '../../services/subscriptions.service';
import { AuthService } from '../../services/auth.service';
import type { Course } from '../../models';

const GRADIENTS = [
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-orange-400 to-amber-600',
  'from-purple-500 to-violet-700',
  'from-rose-400 to-pink-600',
  'from-cyan-500 to-blue-600',
  'from-lime-500 to-green-600',
  'from-fuchsia-500 to-purple-700',
];

function pickGradient(id: string): string {
  const hash = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return GRADIENTS[hash % GRADIENTS.length];
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h} س ${m} د`;
  if (h > 0) return `${h} ساعات`;
  return `${m} دقيقة`;
}

function fallbackText(course: Course): string {
  return course.gradeSubject?.name || course.grade?.name || course.category?.name || course.title;
}

@Component({
  imports: [RouterLink],
  template: `
    <section class="relative overflow-hidden hidden md:block">
      <div class="absolute inset-0 bg-gradient-to-b from-[var(--color-primary)]/5 to-transparent pointer-events-none"></div>
      <div class="max-w-4xl mx-auto px-4 py-16 md:py-24 text-center relative">
        <h1 class="text-2xl md:text-4xl font-bold mb-3 leading-relaxed">
          منصة <span class="text-[var(--color-primary)]">وسيط</span> التعليمية
        </h1>
        <p class="text-[var(--color-text-secondary)] text-sm md:text-base max-w-2xl mx-auto leading-relaxed mb-8">
          نوفر لك محتوى تعليمي متميز من فيديوهات وملخصات واختبارات تفاعلية - في أي وقت ومن أي جهاز
        </p>
        <div class="flex items-center justify-center gap-3 flex-wrap">
          @if (!hasActiveSub()) {
            <a routerLink="/plans" class="btn btn-primary btn-lg">إشترك الان</a>
          }
        </div>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-4 py-12">
      <h2 class="text-base font-semibold mb-6">الدورات المتاحة</h2>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          @for (_ of [1,2,3]; track _) { <div class="skeleton h-32 rounded-lg"></div> }
        </div>
      } @else if (courses().length === 0) {
        <div class="empty-state">
          <h3>لا توجد دورات متاحة حالياً</h3>
          <p>قريباً ستتم إضافة المزيد من الدورات التعليمية</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          @for (course of courses(); track course.id) {
            <a [routerLink]="['/courses', course.id]" class="card overflow-hidden no-underline hover:border-[var(--color-border-hover)] active:scale-[0.98] transition-all flex flex-col">
              <div class="w-full aspect-video bg-gradient-to-br {{ grad(course.id) }} flex items-center justify-center p-3 select-none">
                <span class="text-white/90 font-bold text-lg md:text-xl text-center leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.3)]">{{ label(course) }}</span>
              </div>
              <div class="p-3 flex flex-col flex-1">
                <div class="text-sm font-semibold text-[var(--color-text)] mb-1 line-clamp-2">{{ course.title }}</div>
                <div class="text-xs text-[var(--color-text-tertiary)] mb-2 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  {{ formatDuration(course.totalVideoMinutes ?? 0) }}
                </div>
                <div class="flex items-center gap-1.5 flex-wrap mt-auto">
                  @if (course.category) {
                    <span class="badge badge-neutral text-[11px]">{{ course.category.name }}</span>
                  }
                  @if (course.level) {
                    <span class="badge badge-neutral text-[11px]">{{ course.level.name }}</span>
                  }
                  @if (course.grade) {
                    <span class="badge badge-neutral text-[11px]">{{ course.grade.name }}</span>
                  }
                </div>
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
})
export class HomePage implements OnDestroy {
  readonly #courses = inject(CoursesService);
  readonly #subscriptions = inject(SubscriptionsService);
  readonly #auth = inject(AuthService);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  protected readonly loading = signal(true);
  protected readonly courses = signal<Course[]>([]);
  protected readonly hasActiveSub = signal(false);

  protected readonly grad = pickGradient;
  protected readonly label = fallbackText;
  protected readonly formatDuration = formatDuration;

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    }
  }

  async #init(): Promise<void> {
    try {
      const courses = await this.#courses.findAll();
      this.courses.set(courses);
      if (this.#auth.isAuthenticated()) {
        this.#subscriptions.checkActive().then(r => this.hasActiveSub.set(r.active)).catch(() => {});
      }
    } catch { /* ignore */ } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'courses' || event.detail.domain === 'subscriptions') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }
}
