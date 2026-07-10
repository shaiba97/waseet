import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
import { EnrollmentsService } from '../../services/enrollments.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, BookOpen, FileText, CheckSquare, ClipboardList, AlertCircle, Play } from 'lucide';
import type { IconNode } from 'lucide';
import type { Course, Section } from '../../models';

@Component({
  imports: [RouterLink],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-6">
      @if (loading()) {
        <div class="space-y-3">@for (_ of [1,2,3]; track _) { <div class="skeleton h-16 rounded-lg"></div> }</div>
      } @else if (error()) {
        <div class="empty-state">
          <span [innerHTML]="alertIcon"></span>
          <h3>{{ error() }}</h3>
        </div>
      } @else {
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-4">
          <a [routerLink]="['/courses', courseId()]" class="link">الدورة</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ course().title }}</span>
        </div>

        <h1 class="text-lg font-bold mb-1">{{ course().title }}</h1>
        <p class="text-sm text-[var(--color-text-tertiary)] mb-6">المنهج الدراسي</p>

        @if (!isEnrolled()) {
          <div class="card p-6 text-center mb-6">
            <p class="text-sm text-[var(--color-text-secondary)] mb-3">أنت غير مسجل في هذه الدورة</p>
            <a routerLink="['/courses', courseId()]" class="btn btn-primary">عرض الدورة</a>
          </div>
        } @else {
          @if (sections().length === 0) {
            <div class="empty-state">
              <span [innerHTML]="bookIcon"></span>
              <h3>لا توجد أقسام بعد</h3>
            </div>
          } @else {
            <div class="space-y-3">
              @for (sec of sections(); track sec.id; let si = $index) {
                <div class="card">
                  <div class="px-4 py-3 border-b border-[var(--color-border)]">
                    <h2 class="text-sm font-semibold">القسم {{ si + 1 }}: {{ sec.title }}</h2>
                  </div>
                  <div class="p-2">
                    @for (lesson of sec.lessons ?? []; track lesson.id) {
                      <a [routerLink]="['/courses', courseId(), 'learn', lesson.id]" class="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-[var(--color-surface-2)] no-underline transition-colors">
                        <span class="text-[var(--color-text-tertiary)] shrink-0" [innerHTML]="lessonIcon(lesson.type)"></span>
                        <span class="flex-1 text-sm text-[var(--color-text)]">{{ lesson.title }}</span>
                        <span class="badge text-xs" [class.badge-accent]="lesson.type === 'LECTURE'" [class.badge-warning]="lesson.type === 'QUIZ'" [class.badge-neutral]="lesson.type === 'ASSIGNMENT'">
                          {{ lesson.type === 'LECTURE' ? 'محاضرة' : lesson.type === 'QUIZ' ? 'اختبار' : 'واجب' }}
                        </span>
                        <span class="text-[var(--color-primary)]" [innerHTML]="playIcon"></span>
                      </a>
                    }
                  </div>
                </div>
              }
            </div>
          }
        }
      }
    </div>
  `,
})
export class LearnPage implements OnDestroy {
  readonly #route = inject(ActivatedRoute);
  readonly #courses = inject(CoursesService);
  readonly #enrollments = inject(EnrollmentsService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly bookIcon = this.#ic(BookOpen, 32);
  protected readonly alertIcon = this.#ic(AlertCircle, 32);
  protected readonly playIcon = this.#ic(Play, 14);

  protected lessonIcon = (type: string) =>
    this.#ic(type === 'LECTURE' ? FileText : type === 'QUIZ' ? CheckSquare : ClipboardList, 14);

  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly courseId = signal('');
  protected readonly course = signal<Course>({} as Course);
  protected readonly isEnrolled = signal(false);
  protected readonly sections = signal<Section[]>([]);

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.loading.set(false);
    }
  }

  async #init(): Promise<void> {
    const id = this.#route.snapshot.paramMap.get('id') ?? '';
    this.courseId.set(id);
    try {
      const course = await this.#courses.findById(id);
      this.course.set(course);

      const myEnrollments = await this.#enrollments.getMyEnrollments();
      this.isEnrolled.set(!!myEnrollments.find((e: any) => e.courseId === id));

      this.sections.set(course.sections ?? []);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'courses' || event.detail.domain === 'enrollments' || event.detail.domain === 'curriculum' || event.detail.domain === 'progress') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }
}
