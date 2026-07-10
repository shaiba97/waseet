import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurriculumService } from '../../services/curriculum.service';
import { CoursesService } from '../../services/courses.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, Plus, Pencil, X, AlertCircle, LoaderCircle, FolderOpen, BookOpen, FileText, CheckSquare, ClipboardList } from 'lucide';
import type { IconNode } from 'lucide';
import type { Section, Lesson } from '../../models';

@Component({
  selector: 'app-curriculum',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a routerLink="/courses" class="link">الدورات</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ courseName() }}</span>
        </div>
        <h1>المنهج الدراسي</h1>
        <p>{{ sections().length }} قسم، {{ totalLessons() }} درس</p>
      </div>
      <button type="button" (click)="openSectionForm()" class="btn btn-primary btn-sm">
        <span [innerHTML]="plusIcon"></span>
        قسم جديد
      </button>
    </div>

    @if (error()) {
      <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3 mb-4">
        <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
        <span class="text-[var(--color-danger)] text-sm">{{ error() }}</span>
      </div>
    }

    @if (loading()) {
      <div class="space-y-3">@for (_ of [1,2]; track _) { <div class="skeleton h-20"></div> }</div>
    } @else if (sections().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="folderIcon"></span>
        <h3>لا توجد أقسام بعد</h3>
        <p>أنشئ القسم الأول للبدء في بناء المنهج الدراسي.</p>
      </div>
    } @else {
      <div class="space-y-4">
        @for (sec of sections(); track sec.id; let si = $index) {
          <div
            class="card p-5"
            draggable="true"
            (dragstart)="onSectionDragStart(si)"
            (dragover)="onSectionDragOver($event, si)"
            (drop)="onSectionDrop(si)"
            (dragend)="onDragEnd()"
            [class.opacity-50]="dragSectionIndex() === si"
            [class.border-primary]="dragSectionIndex() !== null && dragSectionIndex() !== si">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-[var(--color-text)]">القسم {{ si + 1 }}: {{ sec.title }}</span>
                <span class="badge badge-neutral text-xs">{{ sec._count?.lessons ?? 0 }} دروس</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" (click)="editSection(sec)" class="btn btn-ghost btn-sm p-1">
                  <span [innerHTML]="pencilIcon"></span>
                </button>
                <button type="button" (click)="deleteSection(sec.id)" class="btn btn-ghost btn-sm p-1 text-[var(--color-danger)]">
                  <span [innerHTML]="xIcon"></span>
                </button>
              </div>
            </div>

            @if (sectionLessons()[sec.id]?.length) {
              <div class="space-y-1.5">
                @for (lesson of sectionLessons()[sec.id]; track lesson.id; let li = $index) {
                  <div
                    class="flex items-center gap-3 rounded-lg border border-[var(--color-border)] px-3 py-2.5 hover:bg-[var(--color-surface-2)] transition-[background] duration-150"
                    draggable="true"
                    (dragstart)="onLessonDragStart(lesson, sec.id)"
                    (dragover)="onLessonDragOver($event, sec.id, li)"
                    (drop)="onLessonDrop(sec.id, li)"
                    (dragend)="onDragEnd()"
                    [class.opacity-50]="dragLessonId() === lesson.id">
                    <a [routerLink]="['/courses', courseId(), 'curriculum', lesson.id]" class="flex items-center gap-3 flex-1 min-w-0 no-underline">
                      <span class="text-[var(--color-text-tertiary)] shrink-0" [innerHTML]="lessonIcon(lesson.type)"></span>
                      <span class="flex-1 text-sm text-[var(--color-text)] truncate">{{ lesson.title }}</span>
                      <span class="badge text-xs shrink-0" [class.badge-accent]="lesson.type === 'LECTURE'" [class.badge-warning]="lesson.type === 'QUIZ'" [class.badge-neutral]="lesson.type === 'ASSIGNMENT'">
                        {{ lesson.type === 'LECTURE' ? 'محاضرة' : lesson.type === 'QUIZ' ? 'اختبار' : 'واجب' }}
                      </span>
                    </a>
                    <button type="button" (click)="editLesson(lesson)" class="btn btn-ghost btn-sm p-1 shrink-0">
                      <span [innerHTML]="pencilIcon"></span>
                    </button>
                    <button type="button" (click)="deleteLesson(lesson.id)" class="btn btn-ghost btn-sm p-1 shrink-0 text-[var(--color-danger)]">
                      <span [innerHTML]="xIcon"></span>
                    </button>
                    <a [routerLink]="['/courses', courseId(), 'curriculum', lesson.id]" class="text-[var(--color-text-tertiary)] shrink-0">
                      <span [innerHTML]="chevronIcon"></span>
                    </a>
                  </div>
                }
              </div>
            }

            <button type="button" (click)="openLessonForm(sec.id)" class="btn btn-ghost btn-sm mt-3">
              <span [innerHTML]="plusIcon"></span>
              إضافة درس
            </button>
          </div>
        }
      </div>
    }

    <!-- Section form modal -->
    @if (showSectionModal()) {
      <div class="modal-overlay" (click)="closeSectionModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editSectionId() ? 'تعديل القسم' : 'قسم جديد' }}</h2>
            <button type="button" (click)="closeSectionModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>
          <form (ngSubmit)="saveSection()" class="flex flex-col gap-4">
            <div>
              <label for="secTitle" class="label">عنوان القسم</label>
              <input id="secTitle" type="text" required [(ngModel)]="sectionFormTitle" name="secTitle" class="input" placeholder="مثال: مقدمة" />
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeSectionModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Lesson form modal -->
    @if (showLessonModal()) {
      <div class="modal-overlay" (click)="closeLessonModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editLessonId() ? 'تعديل الدرس' : 'درس جديد' }}</h2>
            <button type="button" (click)="closeLessonModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>
          <form (ngSubmit)="saveLesson()" class="flex flex-col gap-4">
            <div>
              <label for="lessonTitle" class="label">عنوان الدرس</label>
              <input id="lessonTitle" type="text" required [(ngModel)]="lessonFormTitle" name="lessonTitle" class="input" placeholder="مثال: مقدمة في الجبر" />
            </div>
            <div>
              <label for="lessonType" class="label">نوع الدرس</label>
              <select id="lessonType" required [(ngModel)]="lessonFormType" name="lessonType" class="input">
                <option value="LECTURE">محاضرة</option>
                <option value="QUIZ">اختبار</option>
                <option value="ASSIGNMENT">واجب</option>
              </select>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeLessonModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class CurriculumPage implements OnInit, OnDestroy {
  readonly #curriculum = inject(CurriculumService);
  readonly #courses = inject(CoursesService);
  readonly #route = inject(ActivatedRoute);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly plusIcon = this.#ic(Plus, 14);
  protected readonly pencilIcon = this.#ic(Pencil, 13);
  protected readonly xIcon = this.#ic(X, 13);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly folderIcon = this.#ic(FolderOpen, 32);
  protected readonly fileIcon = this.#ic(FileText, 14);
  protected readonly checkIcon = this.#ic(CheckSquare, 14);
  protected readonly listIcon = this.#ic(ClipboardList, 14);

  protected lessonIcon = (type: string) =>
    this.#ic(type === 'LECTURE' ? FileText : type === 'QUIZ' ? CheckSquare : ClipboardList, 14);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly courseId = signal('');
  protected readonly courseName = signal('');
  protected readonly sections = signal<Section[]>([]);
  protected readonly sectionLessons = signal<Record<string, Lesson[]>>({});

  protected readonly showSectionModal = signal(false);
  protected readonly editSectionId = signal<string | null>(null);
  protected sectionFormTitle = '';

  protected readonly showLessonModal = signal(false);
  protected readonly editLessonId = signal<string | null>(null);
  protected lessonSectionId = '';
  protected lessonFormTitle = '';
  protected lessonFormType: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT' = 'LECTURE';

  // Drag-and-drop
  protected readonly dragSectionIndex = signal<number | null>(null);
  protected readonly dragLessonId = signal<string | null>(null);
  protected readonly dragLessonSection = signal<string | null>(null);

  onSectionDragStart(index: number): void {
    this.dragSectionIndex.set(index);
  }

  onSectionDragOver(ev: DragEvent, index: number): void {
    ev.preventDefault();
  }

  async onSectionDrop(index: number): Promise<void> {
    const from = this.dragSectionIndex();
    this.dragSectionIndex.set(null);
    if (from === null || from === index) return;
    const list = [...this.sections()];
    const [moved] = list.splice(from, 1);
    list.splice(index, 0, moved);
    this.sections.set(list);
    await this.#curriculum.reorderSections(list.map(s => s.id));
  }

  onLessonDragStart(lesson: Lesson, sectionId: string): void {
    this.dragLessonId.set(lesson.id);
    this.dragLessonSection.set(sectionId);
  }

  onLessonDragOver(ev: DragEvent, sectionId: string, index: number): void {
    ev.preventDefault();
  }

  async onLessonDrop(sectionId: string, index: number): Promise<void> {
    const id = this.dragLessonId();
    const fromSection = this.dragLessonSection();
    this.dragLessonId.set(null);
    this.dragLessonSection.set(null);
    if (!id || fromSection === null) return;
    const lessons = [...(this.sectionLessons()[sectionId] ?? [])];
    const idx = lessons.findIndex(l => l.id === id);
    if (idx === -1) return;
    const [moved] = lessons.splice(idx, 1);
    lessons.splice(index, 0, moved);
    this.sectionLessons.update(m => ({ ...m, [sectionId]: lessons }));
    await this.#curriculum.reorderLessons(lessons.map(l => l.id));
  }

  onDragEnd(): void {
    this.dragSectionIndex.set(null);
    this.dragLessonId.set(null);
    this.dragLessonSection.set(null);
  }

  protected totalLessons(): number {
    return Object.values(this.sectionLessons()).reduce((sum, ls) => sum + ls.length, 0);
  }

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    const id = this.#route.snapshot.paramMap.get('id') ?? '';
    this.courseId.set(id);

    try {
      const course = await this.#courses.findById(id);
      this.courseName.set(course.title);
      const secs = await this.#curriculum.findSections(id);
      this.sections.set(secs);
      const lessonMap: Record<string, Lesson[]> = {};
      for (const sec of secs) {
        lessonMap[sec.id] = await this.#curriculum.findLessons(sec.id);
      }
      this.sectionLessons.set(lessonMap);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'curriculum' || event.detail.domain === 'lessons') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  openSectionForm(): void {
    this.editSectionId.set(null);
    this.sectionFormTitle = '';
    this.showSectionModal.set(true);
  }

  editSection(sec: Section): void {
    this.editSectionId.set(sec.id);
    this.sectionFormTitle = sec.title;
    this.showSectionModal.set(true);
  }

  closeSectionModal(): void {
    this.showSectionModal.set(false);
  }

  async saveSection(): Promise<void> {
    this.saving.set(true);
    try {
      if (this.editSectionId()) {
        await this.#curriculum.updateSection(this.editSectionId()!, { title: this.sectionFormTitle });
        this.sections.update(list => list.map(s => s.id === this.editSectionId() ? { ...s, title: this.sectionFormTitle } : s));
      } else {
        const created = await this.#curriculum.createSection({ title: this.sectionFormTitle, courseId: this.courseId() });
        this.sections.update(list => [...list, created]);
      }
      this.showSectionModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  async deleteSection(id: string): Promise<void> {
    if (!confirm('سيتم حذف القسم وجميع دروسه. هل أنت متأكد؟')) return;
    try {
      await this.#curriculum.removeSection(id);
      this.sections.update(list => list.filter(s => s.id !== id));
      this.sectionLessons.update(m => { const { [id]: _, ...rest } = m; return rest; });
    } catch { /* ignore */ }
  }

  openLessonForm(sectionId: string): void {
    this.editLessonId.set(null);
    this.lessonSectionId = sectionId;
    this.lessonFormTitle = '';
    this.lessonFormType = 'LECTURE';
    this.showLessonModal.set(true);
  }

  editLesson(lesson: Lesson): void {
    this.editLessonId.set(lesson.id);
    this.lessonSectionId = lesson.sectionId;
    this.lessonFormTitle = lesson.title;
    this.lessonFormType = lesson.type;
    this.showLessonModal.set(true);
  }

  async deleteLesson(id: string): Promise<void> {
    if (!confirm('حذف هذا الدرس؟')) return;
    try {
      await this.#curriculum.removeLesson(id);
      this.sectionLessons.update(m => {
        const next = { ...m };
        for (const secId of Object.keys(next)) {
          next[secId] = next[secId].filter(l => l.id !== id);
        }
        return next;
      });
    } catch { /* ignore */ }
  }

  closeLessonModal(): void {
    this.showLessonModal.set(false);
  }

  async saveLesson(): Promise<void> {
    this.saving.set(true);
    try {
      if (this.editLessonId()) {
        await this.#curriculum.updateLesson(this.editLessonId()!, { title: this.lessonFormTitle, type: this.lessonFormType });
        const lessons = await this.#curriculum.findLessons(this.lessonSectionId);
        this.sectionLessons.update(m => ({ ...m, [this.lessonSectionId]: lessons }));
      } else {
        await this.#curriculum.createLesson({ title: this.lessonFormTitle, type: this.lessonFormType, sectionId: this.lessonSectionId });
        const lessons = await this.#curriculum.findLessons(this.lessonSectionId);
        this.sectionLessons.update(m => ({ ...m, [this.lessonSectionId]: lessons }));
      }
      this.showLessonModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }
}
