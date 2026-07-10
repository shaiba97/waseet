import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
import { EnrollmentsService } from '../../services/enrollments.service';
import { ProgressService } from '../../services/progress.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, AlertCircle, LoaderCircle, CheckCircle, Play } from 'lucide';
import type { IconNode } from 'lucide';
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

@Component({
  imports: [RouterLink],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-6">
      @if (loading()) {
        <div class="space-y-4">
          <div class="skeleton h-8 w-48"></div>
          <div class="skeleton h-48 rounded-lg"></div>
        </div>
      } @else if (error()) {
        <div class="empty-state">
          <span [innerHTML]="alertIcon"></span>
          <h3>حدث خطأ</h3>
          <p>{{ error() }}</p>
        </div>
      } @else {
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-4">
          <a routerLink="/" class="link">الدورات</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ course().title }}</span>
        </div>

        <div class="card overflow-hidden mb-6 flex flex-col md:flex-row">
          <div class="w-full md:w-80 aspect-video md:aspect-auto md:min-h-[250px] shrink-0">
            <div class="w-full h-full bg-gradient-to-br {{ grad(course().id) }} flex flex-col items-center justify-center gap-1 p-3 select-none">
              <span class="text-white/80 font-black text-2xl md:text-3xl leading-none">{{ (fallbackLabel(course()) || '?').charAt(0) }}</span>
              <span class="text-white/90 font-bold text-xs text-center leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.3)] max-w-[12ch] md:max-w-[10ch]">{{ fallbackLabel(course()) }}</span>
            </div>
          </div>
          <div class="p-4 md:p-5 flex-1 min-w-0">
            <h1 class="text-base md:text-lg font-bold mb-1">{{ course().title }}</h1>
            @if (course().subtitle) {
              <p class="text-sm text-[var(--color-text-secondary)] mb-3">{{ course().subtitle }}</p>
            }
            <div class="flex items-center gap-2 flex-wrap text-xs text-[var(--color-text-tertiary)]">
              @if (course().category) { <span class="badge badge-neutral">{{ course().category!.name }}</span> }
              @if (course().level) { <span class="badge badge-neutral">{{ course().level!.name }}</span> }
              @if (course().grade) { <span class="badge badge-neutral">{{ course().grade!.name }}</span> }
              @if (course().gradeSubject) { <span class="badge badge-neutral">{{ course().gradeSubject!.name }}</span> }
            </div>
          </div>
        </div>

        @if (course().objectives && course().objectives!.length > 0) {
          <div class="card p-5 mb-6">
            <h2 class="text-sm font-semibold mb-3">ماذا ستتعلم؟</h2>
            <ul class="space-y-2">
              @for (obj of course().objectives; track obj.id) {
                <li class="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                  <span class="text-[var(--color-primary)] mt-0.5 shrink-0" [innerHTML]="checkIcon"></span>
                  <span>{{ obj.text }}</span>
                </li>
              }
            </ul>
          </div>
        }

        @if (course().description) {
          <div class="card p-5 mb-6">
            <h2 class="text-sm font-semibold mb-3">عن الدورة</h2>
            <p class="text-sm text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-line">{{ course().description }}</p>
          </div>
        }

        <div class="flex items-center gap-3 mb-6">
          @if (!isEnrolled()) {
            <button type="button" (click)="enroll()" [disabled]="enrolling()" class="btn btn-primary btn-lg">
              @if (enrolling()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
              {{ enrolling() ? 'جارٍ...' : 'التحق الآن' }}
            </button>
          } @else {
            <a [routerLink]="['/courses', course().id, 'learn']" class="btn btn-primary btn-lg">
              <span [innerHTML]="playIcon"></span>
              ابدأ التعلم
            </a>
            @if (progress() !== null) {
              <div class="text-sm text-[var(--color-text-tertiary)]">
                التقدم: {{ progress()!.percentage }}%
              </div>
            }
          }
        </div>

        @if (progress() !== null) {
          <div class="progress-bar max-w-xs">
            <div class="progress-bar-fill" [style.width.%]="progress()!.percentage"></div>
          </div>
        }
      }
    </div>
  `,
})
export class CourseDetailPage implements OnDestroy {
  readonly #route = inject(ActivatedRoute);
  readonly #courses = inject(CoursesService);
  readonly #enrollments = inject(EnrollmentsService);
  readonly #progress = inject(ProgressService);
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #toast = inject(ToastService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly alertIcon = this.#ic(AlertCircle, 32);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly checkIcon = this.#ic(CheckCircle, 14);
  protected readonly playIcon = this.#ic(Play, 16);

  protected readonly grad = pickGradient;
  protected readonly fallbackLabel = fallbackText;

  protected readonly loading = signal(true);
  protected readonly enrolling = signal(false);
  protected readonly error = signal('');
  protected readonly course = signal<Course>({} as Course);
  protected readonly isEnrolled = signal(false);
  protected readonly progress = signal<{ percentage: number; completedLessons: number; totalLessons: number } | null>(null);
  protected readonly enrollments = signal<any[]>([]);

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
    try {
      const course = await this.#courses.findById(id);
      this.course.set(course);

      if (this.#auth.isAuthenticated()) {
        try {
          const myEnrollments = await this.#enrollments.getMyEnrollments();
          this.enrollments.set(myEnrollments);
          const enrolled = myEnrollments.find((e: any) => e.courseId === id);
          if (enrolled) {
            this.isEnrolled.set(true);
            try {
              const p = await this.#progress.getCourseProgress(id);
              this.progress.set(p);
            } catch { /* ignore */ }
          }
        } catch { /* ignore */ }
      }
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'courses' || event.detail.domain === 'enrollments' || event.detail.domain === 'progress') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  async enroll(): Promise<void> {
    if (!this.#auth.isAuthenticated()) {
      this.#toast.show('يرجى تسجيل الدخول أولاً', 'info');
      this.#router.navigateByUrl('/login');
      return;
    }
    this.enrolling.set(true);
    try {
      await this.#enrollments.enroll(this.course().id);
      this.isEnrolled.set(true);
      this.#toast.show('تم التسجيل في الدورة بنجاح', 'success');
    } catch (err: unknown) {
      this.#toast.show(getErrorMsg(err), 'error');
    } finally {
      this.enrolling.set(false);
    }
  }
}
