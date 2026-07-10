import { Component, inject, signal, computed, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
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

function fallbackText(course: Course): string {
  return course.gradeSubject?.name || course.grade?.name || course.category?.name || course.title;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h} س ${m} د`;
  if (h > 0) return `${h} ساعات`;
  return `${m} دقيقة`;
}

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/\s+/).filter(Boolean);
}

interface ScoredCourse {
  course: Course;
  score: number;
}

function rankCourses(courses: Course[], query: string): ScoredCourse[] {
  if (!query.trim()) return courses.map(c => ({ course: c, score: 0 }));
  const tokens = tokenize(query);
  const q = query.toLowerCase();
  const scored: ScoredCourse[] = [];

  for (const course of courses) {
    let score = 0;
    const title = (course.title ?? '').toLowerCase();
    const subtitle = (course.subtitle ?? '').toLowerCase();
    const description = (course.description ?? '').toLowerCase();
    const category = (course.category?.name ?? '').toLowerCase();
    const level = (course.level?.name ?? '').toLowerCase();
    const grade = (course.grade?.name ?? '').toLowerCase();
    const gradeSubject = (course.gradeSubject?.name ?? '').toLowerCase();
    const subject = (course.subject?.name ?? '').toLowerCase();
    const subcategory = (course.subcategory?.name ?? '').toLowerCase();

    const allText = [title, subtitle, description, category, level, grade, gradeSubject, subject, subcategory].join(' ');

    for (const token of tokens) {
      if (title.includes(token)) { score += 100; if (title.startsWith(token)) score += 40; }
      if (subtitle.includes(token)) { score += 60; if (subtitle.startsWith(token)) score += 20; }
      if (description.includes(token)) { score += 40; if (description.startsWith(token)) score += 15; }
      if (category.includes(token)) score += 35;
      if (level.includes(token)) score += 30;
      if (grade.includes(token)) score += 30;
      if (gradeSubject.includes(token)) score += 25;
      if (subject.includes(token)) score += 25;
      if (subcategory.includes(token)) score += 20;
    }

    if (allText.includes(q)) score += 50;
    if (score > 0) scored.push({ course, score });
  }

  return scored.sort((a, b) => b.score - a.score);
}

@Component({
  imports: [RouterLink],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-6">
      <div class="mb-6">
        <div class="flex items-center gap-3 mb-2">
          <a routerLink="/home" class="text-sm text-[var(--color-primary)] hover:underline">الرئيسية</a>
          <span class="text-sm text-[var(--color-text-tertiary)]">/</span>
          <span class="text-sm text-[var(--color-text-tertiary)]">الدورات</span>
        </div>
        <div>
          <h1 class="text-lg font-semibold">{{ search() ? 'نتائج البحث' : 'جميع الدورات' }}</h1>
          <p class="text-sm text-[var(--color-text-tertiary)] mt-1">{{ results().length }} من أصل {{ courses().length }}</p>
        </div>
      </div>

      <div class="flex-1 min-w-0">
        @if (loading()) {
          <div class="grid grid-cols-1 md:flex md:flex-wrap gap-4">
            @for (_ of [1,2,3]; track _) { <div class="skeleton w-full md:w-[50vw] h-[30vh] rounded-lg"></div> }
          </div>
        } @else if (results().length === 0) {
          <div class="card p-8 text-center">
            <svg class="w-14 h-14 mx-auto text-[var(--color-text-tertiary)] mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <h3 class="text-base font-semibold mb-2">{{ search() ? 'لا توجد نتائج ل "' + search() + '"' : 'لا توجد دورات' }}</h3>
            <p class="text-sm text-[var(--color-text-tertiary)] mb-4">
              @if (search()) { تأكد من كتابة الكلمة بشكل صحيح أو استخدم كلمات أعم }
              @else { قريباً سنضيف المزيد من الدورات التعليمية }
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:flex md:flex-wrap gap-4">
            @for (item of results(); track item.course.id) {
              <a [routerLink]="['/courses', item.course.id]" class="card overflow-hidden no-underline hover:border-[var(--color-border-hover)] hover:-translate-y-0.5 active:scale-[0.98] transition-all flex flex-col md:flex-row w-full md:w-[50vw] md:h-[30vh]">
                <div class="w-full md:w-[40%] aspect-video md:aspect-auto md:h-full bg-gradient-to-br {{ pickGradient(item.course.id) }} flex items-center justify-center p-3 select-none shrink-0">
                  <span class="text-white/90 font-bold text-base md:text-lg text-center leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.3)]">{{ fallback(item.course) }}</span>
                </div>
                <div class="p-3 flex flex-col flex-1 min-w-0">
                  <div class="text-sm font-semibold text-[var(--color-text)] line-clamp-2">{{ item.course.title }}</div>
                  @if (item.course.subtitle) {
                    <p class="text-xs text-[var(--color-text-tertiary)] line-clamp-2 mt-1">{{ item.course.subtitle }}</p>
                  }
                  <div class="flex items-center gap-2 mt-auto pt-2 flex-wrap">
                    @if (item.course.category) { <span class="badge badge-neutral text-[11px]">{{ item.course.category.name }}</span> }
                    @if (item.course.level) { <span class="badge badge-neutral text-[11px]">{{ item.course.level.name }}</span> }
                    @if (item.course.grade) { <span class="badge badge-neutral text-[11px]">{{ item.course.grade.name }}</span> }
                    @if (item.course.subject) { <span class="badge badge-neutral text-[11px]">{{ item.course.subject.name }}</span> }
                    @if (item.course.totalVideoMinutes) {
                      <span class="text-[11px] text-[var(--color-text-tertiary)] flex items-center gap-1">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        {{ formatDuration(item.course.totalVideoMinutes) }}
                      </span>
                    }
                  </div>
                </div>
              </a>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class CourseListPage implements OnDestroy {
  readonly #courses = inject(CoursesService);
  readonly #route = inject(ActivatedRoute);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);

  protected readonly loading = signal(true);
  protected readonly courses = signal<Course[]>([]);
  protected readonly search = signal('');

  protected readonly results = computed<ScoredCourse[]>(() => rankCourses(this.courses(), this.search()));

  protected readonly pickGradient = pickGradient;
  protected readonly fallback = fallbackText;
  protected readonly formatDuration = formatDuration;

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.loading.set(false);
    }
  }

  async #init(): Promise<void> {
    const q = this.#route.snapshot.queryParamMap.get('q') ?? '';
    if (q) this.search.set(q);
    try {
      this.courses.set(await this.#courses.findAll());
    } catch { /* ignore */ } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'courses') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }
}
