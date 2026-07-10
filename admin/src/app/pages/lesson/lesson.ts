import { Component, inject, signal, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurriculumService } from '../../services/curriculum.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, Plus, Pencil, X, AlertCircle, LoaderCircle, Video, FileText, FileImage, BookOpen, AlignLeft, Paperclip } from 'lucide';
import type { IconNode } from 'lucide';
import type { Lesson, LessonItem, LessonDescription, LessonResource } from '../../models';

@Component({
  selector: 'app-lesson',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a [routerLink]="['/courses', courseId(), 'curriculum']" class="link">المنهج</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ title }}</span>
        </div>
        <h1>{{ title }}</h1>
        <span class="badge mt-1" [class.badge-accent]="type === 'LECTURE'" [class.badge-warning]="type === 'QUIZ'" [class.badge-neutral]="type === 'ASSIGNMENT'">
          {{ type === 'LECTURE' ? 'محاضرة' : type === 'QUIZ' ? 'اختبار' : 'واجب' }}
        </span>
      </div>
    </div>

    @if (error()) {
      <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3 mb-4">
        <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
        <span class="text-[var(--color-danger)] text-sm">{{ error() }}</span>
      </div>
    }

    @if (loading()) {
      <div class="skeleton h-40"></div>
    } @else {
      <!-- Lesson metadata -->
      <div class="card p-6 mb-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold">معلومات الدرس</h2>
          <div class="flex items-center gap-1">
            @if (!editMode()) {
              <button type="button" (click)="enableEdit()" class="btn btn-ghost btn-sm">
                <span [innerHTML]="pencilIcon"></span>
                تعديل
              </button>
              <button type="button" (click)="deleteLesson()" class="btn btn-ghost btn-sm text-[var(--color-danger)]">
                <span [innerHTML]="xIcon"></span>
                حذف
              </button>
            }
          </div>
        </div>
        @if (editMode()) {
          <form (ngSubmit)="saveLesson()" class="flex flex-col gap-4">
            <div>
              <label for="lessonTitle" class="label">العنوان</label>
              <input id="lessonTitle" type="text" required [(ngModel)]="formTitle" name="lessonTitle" class="input" />
            </div>
            <div>
              <label for="lessonType" class="label">النوع</label>
              <select id="lessonType" required [(ngModel)]="formType" name="lessonType" class="input">
                <option value="LECTURE">محاضرة</option>
                <option value="QUIZ">اختبار</option>
                <option value="ASSIGNMENT">واجب</option>
              </select>
            </div>
            <div class="flex items-center gap-3">
              <button type="submit" [disabled]="saving()" class="btn btn-primary btn-sm">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="cancelEdit()" class="btn btn-ghost btn-sm">إلغاء</button>
            </div>
          </form>
        } @else {
          <div class="flex items-center gap-4">
            <div>
              <p class="text-xs text-[var(--color-text-tertiary)] mb-0.5">العنوان</p>
              <p class="text-sm text-[var(--color-text)]">{{ title }}</p>
            </div>
            <div>
              <p class="text-xs text-[var(--color-text-tertiary)] mb-0.5">النوع</p>
              <span class="badge text-xs" [class.badge-accent]="type === 'LECTURE'" [class.badge-warning]="type === 'QUIZ'" [class.badge-neutral]="type === 'ASSIGNMENT'">
                {{ type === 'LECTURE' ? 'محاضرة' : type === 'QUIZ' ? 'اختبار' : 'واجب' }}
              </span>
            </div>
          </div>
        }
      </div>

      <!-- Items -->
      <div class="card p-6 mb-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold flex items-center gap-2">
            <span [innerHTML]="itemsIcon"></span>
            المحتوى
          </h2>
          <button type="button" (click)="openItemForm()" class="btn btn-primary btn-sm">
            <span [innerHTML]="plusIcon"></span>
            إضافة محتوى
          </button>
        </div>

        @if (items().length === 0) {
          <p class="text-sm text-[var(--color-text-tertiary)]">لا يوجد محتوى بعد.</p>
        } @else {
          <div class="space-y-2">
            @for (item of items(); track item.id) {
              <div class="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-3">
                <span class="text-[var(--color-text-tertiary)] mt-0.5 shrink-0" [innerHTML]="itemIcon(item.kind)"></span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-[var(--color-text)]">{{ item.title || item.kind }}</p>
                  @if (item.kind === 'text' && item.content) {
                    <p class="text-xs text-[var(--color-text-tertiary)] mt-1 line-clamp-2">{{ item.content }}</p>
                  }
                  @if ((item.kind === 'video' || item.kind === 'pdf') && item.url) {
                    <p class="text-xs text-[var(--color-text-tertiary)] mt-1 truncate dir-ltr">{{ item.url }}</p>
                  }
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" (click)="editItem(item)" class="btn btn-ghost btn-sm p-1">
                    <span [innerHTML]="pencilIcon"></span>
                  </button>
                  <button type="button" (click)="deleteItem(item.id)" class="btn btn-ghost btn-sm p-1 text-[var(--color-danger)]">
                    <span [innerHTML]="xIcon"></span>
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Descriptions -->
      <div class="card p-6 mb-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold flex items-center gap-2">
            <span [innerHTML]="descIcon"></span>
            الشروحات
          </h2>
          <button type="button" (click)="openDescForm()" class="btn btn-primary btn-sm">
            <span [innerHTML]="plusIcon"></span>
            إضافة شرح
          </button>
        </div>

        @if (descriptions().length === 0) {
          <p class="text-sm text-[var(--color-text-tertiary)]">لا توجد شروحات بعد.</p>
        } @else {
          <div class="space-y-3">
            @for (desc of descriptions(); track desc.id) {
              <div class="rounded-lg bg-[var(--color-surface-2)] p-3">
                <div class="flex items-start gap-2">
                  <p class="flex-1 text-sm text-[var(--color-text)] whitespace-pre-wrap">{{ desc.content }}</p>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" (click)="editDesc(desc)" class="btn btn-ghost btn-sm p-1">
                      <span [innerHTML]="pencilIcon"></span>
                    </button>
                    <button type="button" (click)="deleteDesc(desc.id)" class="btn btn-ghost btn-sm p-1 text-[var(--color-danger)]">
                      <span [innerHTML]="xIcon"></span>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Resources -->
      <div class="card p-6 mb-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold flex items-center gap-2">
            <span [innerHTML]="resourceIcon"></span>
            الموارد
          </h2>
          <button type="button" (click)="openResourceForm()" class="btn btn-primary btn-sm">
            <span [innerHTML]="plusIcon"></span>
            إضافة مورد
          </button>
        </div>

        @if (resources().length === 0) {
          <p class="text-sm text-[var(--color-text-tertiary)]">لا توجد موارد بعد.</p>
        } @else {
          <div class="space-y-2">
            @for (res of resources(); track res.id) {
              <div class="flex items-center gap-3 rounded-lg border border-[var(--color-border)] px-3 py-2.5">
                <span class="text-[var(--color-text-tertiary)]" [innerHTML]="resIcon(res.kind)"></span>
                <span class="flex-1 text-sm text-[var(--color-text)]">{{ res.title }}</span>
                <a [href]="res.url" target="_blank" class="link text-xs">عرض</a>
                <button type="button" (click)="deleteResource(res.id)" class="btn btn-ghost btn-sm p-1 text-[var(--color-danger)]">
                  <span [innerHTML]="xIcon"></span>
                </button>
              </div>
            }
          </div>
        }
      </div>
    }

    <!-- Item form modal -->
    @if (showItemModal()) {
      <div class="modal-overlay" (click)="closeItemModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editItemId() ? 'تعديل المحتوى' : 'إضافة محتوى' }}</h2>
            <button type="button" (click)="closeItemModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>
          <form (ngSubmit)="saveItem()" class="flex flex-col gap-4">
            <div>
              <label for="itemKind" class="label">النوع</label>
              <select id="itemKind" required [(ngModel)]="itemFormKind" name="itemKind" class="input">
                <option value="video">فيديو</option>
                <option value="pdf">ملف PDF</option>
                <option value="text">نص</option>
              </select>
            </div>
            <div>
              <label for="itemTitle" class="label">العنوان</label>
              <input id="itemTitle" type="text" [(ngModel)]="itemFormTitle" name="itemTitle" class="input" placeholder="مثال: فيديو شرح" />
            </div>
            @if (itemFormKind === 'text') {
              <div>
                <label for="itemContent" class="label">المحتوى النصي</label>
                <textarea id="itemContent" [(ngModel)]="itemFormContent" name="itemContent" rows="6" class="input resize-none" placeholder="نص المحتوى..."></textarea>
              </div>
            }
            @if (itemFormKind === 'video' || itemFormKind === 'pdf') {
              <div>
                <label for="itemUrl" class="label">الرابط</label>
                <input id="itemUrl" type="url" [(ngModel)]="itemFormUrl" name="itemUrl" class="input" placeholder="https://example.com/file.mp4" />
              </div>
            }
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeItemModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Description form modal -->
    @if (showDescModal()) {
      <div class="modal-overlay" (click)="closeDescModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editDescId() ? 'تعديل الشرح' : 'إضافة شرح' }}</h2>
            <button type="button" (click)="closeDescModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>
          <form (ngSubmit)="saveDesc()" class="flex flex-col gap-4">
            <div>
              <label for="descContent" class="label">الشرح</label>
              <textarea id="descContent" required [(ngModel)]="descFormContent" name="descContent" rows="6" class="input resize-none" placeholder="نص الشرح..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeDescModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Resource form modal -->
    @if (showResourceModal()) {
      <div class="modal-overlay" (click)="closeResourceModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>إضافة مورد</h2>
            <button type="button" (click)="closeResourceModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>
          <form (ngSubmit)="saveResource()" class="flex flex-col gap-4">
            <div>
              <label for="resTitle" class="label">عنوان المورد</label>
              <input id="resTitle" type="text" required [(ngModel)]="resFormTitle" name="resTitle" class="input" placeholder="مثال: كتاب الرياضيات" />
            </div>
            <div>
              <label for="resKind" class="label">النوع</label>
              <select id="resKind" required [(ngModel)]="resFormKind" name="resKind" class="input">
                <option value="pdf">PDF</option>
                <option value="image">صورة</option>
              </select>
            </div>
            <div>
              <label for="resUrl" class="label">الرابط</label>
              <input id="resUrl" type="url" required [(ngModel)]="resFormUrl" name="resUrl" class="input" placeholder="https://example.com/resource.pdf" />
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) { <span class="animate-spin" [innerHTML]="spinnerIcon"></span> }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeResourceModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class LessonPage implements OnInit {
  readonly #curriculum = inject(CurriculumService);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly plusIcon = this.#ic(Plus, 14);
  protected readonly pencilIcon = this.#ic(Pencil, 13);
  protected readonly xIcon = this.#ic(X, 13);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly videoIcon = this.#ic(Video, 16);
  protected readonly pdfIcon = this.#ic(FileText, 16);
  protected readonly textIcon = this.#ic(BookOpen, 16);
  protected readonly itemsIcon = this.#ic(AlignLeft, 16);
  protected readonly descIcon = this.#ic(BookOpen, 16);
  protected readonly resourceIcon = this.#ic(Paperclip, 16);

  protected itemIcon = (kind: string) =>
    this.#ic(kind === 'video' ? Video : kind === 'pdf' ? FileText : BookOpen, 16);

  protected resIcon = (kind: string) =>
    this.#ic(kind === 'pdf' ? FileText : FileImage, 16);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly editMode = signal(false);
  protected readonly courseId = signal('');
  protected readonly lessonId = signal('');
  protected title = '';
  protected type = '';
  protected formTitle = '';
  protected formType: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT' = 'LECTURE';

  protected readonly items = signal<LessonItem[]>([]);
  protected readonly descriptions = signal<LessonDescription[]>([]);
  protected readonly resources = signal<LessonResource[]>([]);

  // Item form
  protected readonly showItemModal = signal(false);
  protected readonly editItemId = signal<string | null>(null);
  protected itemFormKind = 'video';
  protected itemFormTitle = '';
  protected itemFormUrl = '';
  protected itemFormContent = '';

  // Description form
  protected readonly showDescModal = signal(false);
  protected readonly editDescId = signal<string | null>(null);
  protected descFormContent = '';

  // Resource form
  protected readonly showResourceModal = signal(false);
  protected resFormTitle = '';
  protected resFormKind: 'pdf' | 'image' = 'pdf';
  protected resFormUrl = '';

  async ngOnInit(): Promise<void> {
    const lessonId = this.#route.snapshot.paramMap.get('lessonId') ?? '';
    const courseId = this.#route.snapshot.paramMap.get('id') ?? '';
    this.lessonId.set(lessonId);
    this.courseId.set(courseId);

    try {
      const lesson = await this.#curriculum.findLessonById(lessonId);
      this.title = lesson.title;
      this.type = lesson.type;
      this.items.set(lesson.items ?? []);
      this.descriptions.set(lesson.descriptions ?? []);
      this.resources.set(lesson.resources ?? []);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.loading.set(false);
    }
  }

  // Lesson metadata CRUD
  enableEdit(): void {
    this.formTitle = this.title;
    this.formType = this.type as 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';
    this.editMode.set(true);
  }

  cancelEdit(): void {
    this.editMode.set(false);
  }

  async saveLesson(): Promise<void> {
    this.saving.set(true);
    try {
      await this.#curriculum.updateLesson(this.lessonId(), { title: this.formTitle, type: this.formType });
      this.title = this.formTitle;
      this.type = this.formType;
      this.editMode.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  async deleteLesson(): Promise<void> {
    if (!confirm('حذف هذا الدرس؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
      await this.#curriculum.removeLesson(this.lessonId());
      this.#router.navigate(['/courses', this.courseId(), 'curriculum']);
    } catch { /* ignore */ }
  }

  // Item CRUD
  openItemForm(): void {
    this.editItemId.set(null);
    this.itemFormKind = 'video';
    this.itemFormTitle = '';
    this.itemFormUrl = '';
    this.itemFormContent = '';
    this.showItemModal.set(true);
  }

  editItem(item: LessonItem): void {
    this.editItemId.set(item.id);
    this.itemFormKind = item.kind;
    this.itemFormTitle = item.title ?? '';
    this.itemFormUrl = item.url ?? '';
    this.itemFormContent = item.content ?? '';
    this.showItemModal.set(true);
  }

  closeItemModal(): void { this.showItemModal.set(false); }

  async saveItem(): Promise<void> {
    this.saving.set(true);
    try {
      if (this.editItemId()) {
        await this.#curriculum.updateItem(this.editItemId()!, {
          kind: this.itemFormKind as 'video' | 'pdf' | 'text',
          title: this.itemFormTitle || undefined,
          url: this.itemFormUrl || undefined,
          content: this.itemFormContent || undefined,
        });
      } else {
        await this.#curriculum.createItem({
          lessonId: this.lessonId(),
          kind: this.itemFormKind as 'video' | 'pdf' | 'text',
          title: this.itemFormTitle || undefined,
          url: this.itemFormUrl || undefined,
          content: this.itemFormContent || undefined,
        });
      }
      const lesson = await this.#curriculum.findLessonById(this.lessonId());
      this.items.set(lesson.items ?? []);
      this.showItemModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  async deleteItem(id: string): Promise<void> {
    if (!confirm('حذف هذا المحتوى؟')) return;
    try { await this.#curriculum.removeItem(id); this.items.update(list => list.filter(i => i.id !== id)); } catch { /* ignore */ }
  }

  // Description CRUD
  openDescForm(): void {
    this.editDescId.set(null);
    this.descFormContent = '';
    this.showDescModal.set(true);
  }

  editDesc(desc: LessonDescription): void {
    this.editDescId.set(desc.id);
    this.descFormContent = desc.content;
    this.showDescModal.set(true);
  }

  closeDescModal(): void { this.showDescModal.set(false); }

  async saveDesc(): Promise<void> {
    this.saving.set(true);
    try {
      if (this.editDescId()) {
        await this.#curriculum.updateDescription(this.editDescId()!, { content: this.descFormContent });
      } else {
        await this.#curriculum.createDescription({ lessonId: this.lessonId(), content: this.descFormContent });
      }
      const lesson = await this.#curriculum.findLessonById(this.lessonId());
      this.descriptions.set(lesson.descriptions ?? []);
      this.showDescModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  async deleteDesc(id: string): Promise<void> {
    if (!confirm('حذف هذا الشرح؟')) return;
    try { await this.#curriculum.removeDescription(id); this.descriptions.update(list => list.filter(d => d.id !== id)); } catch { /* ignore */ }
  }

  // Resource CRUD
  openResourceForm(): void {
    this.resFormTitle = '';
    this.resFormKind = 'pdf';
    this.resFormUrl = '';
    this.showResourceModal.set(true);
  }

  closeResourceModal(): void { this.showResourceModal.set(false); }

  async saveResource(): Promise<void> {
    this.saving.set(true);
    try {
      await this.#curriculum.createResource({ lessonId: this.lessonId(), title: this.resFormTitle, kind: this.resFormKind, url: this.resFormUrl });
      const lesson = await this.#curriculum.findLessonById(this.lessonId());
      this.resources.set(lesson.resources ?? []);
      this.showResourceModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  async deleteResource(id: string): Promise<void> {
    if (!confirm('حذف هذا المورد؟')) return;
    try { await this.#curriculum.removeResource(id); this.resources.update(list => list.filter(r => r.id !== id)); } catch { /* ignore */ }
  }
}
