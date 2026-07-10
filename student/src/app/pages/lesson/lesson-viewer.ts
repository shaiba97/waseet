import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurriculumService } from '../../services/curriculum.service';
import { ProgressService } from '../../services/progress.service';
import { ToastService } from '../../services/toast.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, Video, FileText, BookOpen, CheckCircle, AlertCircle } from 'lucide';
import type { IconNode } from 'lucide';
import type { Lesson } from '../../models';

@Component({
  imports: [RouterLink],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-6">
      @if (loading()) {
        <div class="skeleton h-64 rounded-lg"></div>
      } @else if (error()) {
        <div class="empty-state">
          <span [innerHTML]="alertIcon"></span>
          <h3>{{ error() }}</h3>
        </div>
      } @else {
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-4">
          <a [routerLink]="['/courses', courseId(), 'learn']" class="link">الدورة</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ lesson().title }}</span>
        </div>

        <div class="flex items-center justify-between mb-4">
          <div>
            <h1 class="text-lg font-bold">{{ lesson().title }}</h1>
            <span class="badge mt-1" [class.badge-accent]="lesson().type === 'LECTURE'" [class.badge-warning]="lesson().type === 'QUIZ'" [class.badge-neutral]="lesson().type === 'ASSIGNMENT'">
              {{ lesson().type === 'LECTURE' ? 'محاضرة' : lesson().type === 'QUIZ' ? 'اختبار' : 'واجب' }}
            </span>
          </div>
          <button type="button" (click)="markComplete()" [disabled]="completed()" class="btn btn-primary btn-sm">
            <span [innerHTML]="checkIcon"></span>
            {{ completed() ? 'تم الإكمال' : 'إكمال' }}
          </button>
        </div>

        <!-- Items -->
        @if (lesson().items && lesson().items!.length > 0) {
          <div class="space-y-4 mb-6">
            @for (item of lesson().items; track item.id) {
              <div class="card p-5">
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-[var(--color-text-tertiary)]" [innerHTML]="itemIcon(item.kind)"></span>
                  <h3 class="text-sm font-semibold">{{ item.title || (item.kind === 'video' ? 'فيديو' : item.kind === 'pdf' ? 'ملف PDF' : 'نص') }}</h3>
                </div>
                @if (item.kind === 'video' && item.url) {
                  <div class="aspect-video rounded-lg bg-black flex items-center justify-center">
                    <video controls class="w-full h-full rounded-lg" [src]="item.url"></video>
                  </div>
                }
                @if (item.kind === 'pdf' && item.url) {
                  <div class="rounded-lg bg-[var(--color-surface-2)] p-4 text-center">
                    <p class="text-sm text-[var(--color-text-secondary)] mb-2">ملف PDF</p>
                    <a [href]="item.url" target="_blank" class="btn btn-primary btn-sm">فتح الملف</a>
                  </div>
                }
                @if (item.kind === 'text' && item.content) {
                  <div class="text-sm text-[var(--color-text-secondary)] whitespace-pre-wrap leading-relaxed">{{ item.content }}</div>
                }
              </div>
            }
          </div>
        }

        <!-- Descriptions -->
        @if (lesson().descriptions && lesson().descriptions!.length > 0) {
          <div class="card p-5 mb-6">
            <h2 class="text-sm font-semibold mb-3">الشروحات</h2>
            <div class="space-y-3">
              @for (desc of lesson().descriptions; track desc.id) {
                <div class="rounded-lg bg-[var(--color-surface-2)] p-3">
                  <p class="text-sm text-[var(--color-text-secondary)] whitespace-pre-wrap">{{ desc.content }}</p>
                </div>
              }
            </div>
          </div>
        }

        <!-- Resources -->
        @if (lesson().resources && lesson().resources!.length > 0) {
          <div class="card p-5 mb-6">
            <h2 class="text-sm font-semibold mb-3">الموارد</h2>
            <div class="space-y-2">
              @for (res of lesson().resources; track res.id) {
                <div class="flex items-center gap-3 rounded-lg border border-[var(--color-border)] px-3 py-2.5">
                  <span class="text-[var(--color-text-tertiary)] text-sm">{{ res.title }}</span>
                  <a [href]="res.url" target="_blank" class="btn btn-ghost btn-sm ms-auto">تحميل</a>
                </div>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class LessonViewerPage implements OnDestroy {
  readonly #route = inject(ActivatedRoute);
  readonly #curriculum = inject(CurriculumService);
  readonly #progress = inject(ProgressService);
  readonly #toast = inject(ToastService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly alertIcon = this.#ic(AlertCircle, 32);
  protected readonly checkIcon = this.#ic(CheckCircle, 14);

  protected itemIcon = (kind: string) =>
    this.#ic(kind === 'video' ? Video : kind === 'pdf' ? FileText : BookOpen, 20);

  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly lesson = signal<Lesson>({} as Lesson);
  protected readonly courseId = signal('');
  protected readonly completed = signal(false);

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#init();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.loading.set(false);
    }
  }
  async #init(): Promise<void> {
    const lessonId = this.#route.snapshot.paramMap.get('lessonId') ?? '';
    const courseId = this.#route.snapshot.paramMap.get('id') ?? '';
    this.courseId.set(courseId);

    try {
      const lesson = await this.#curriculum.findLessonById(lessonId);
      this.lesson.set(lesson);
      try {
        const p = await this.#progress.getLessonProgress(lessonId);
        this.completed.set(p.completed);
      } catch { /* ignore */ }
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }

  async markComplete(): Promise<void> {
    try {
      await this.#progress.updateProgress(this.lesson().id, { completed: !this.completed() });
      this.completed.update(v => !v);
      this.#toast.show(this.completed() ? 'تم إكمال الدرس' : 'تم إلغاء الإكمال', 'success');
    } catch { /* ignore */ }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'curriculum' || event.detail.domain === 'progress') this.#init();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }
}
