import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CategoriesService } from '../../services/categories.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { Plus, Folder, Pencil, X, AlertCircle, LoaderCircle, BookOpen } from 'lucide';
import type { IconNode } from 'lucide';
import type { Category, Level } from '../../models';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>التصنيفات</h1>
        <p>{{ categories().length }} تصنيف</p>
      </div>
      <button type="button" (click)="openNew()" class="btn btn-primary btn-sm">
        <span [innerHTML]="plusIcon"></span>
        تصنيف جديد
      </button>
    </div>

    @if (loading()) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3]; track _) {
          <div class="skeleton h-32"></div>
        }
      </div>
    } @else if (categories().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="folderIcon"></span>
        <h3>لا توجد تصنيفات بعد</h3>
        <p>أنشئ أول تصنيف للبدء.</p>
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (cat of categories(); track cat.id) {
          <div class="card p-5 flex flex-col">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-primary-hover)]" [innerHTML]="folderIcon"></span>
                </div>
                <div>
                  <p class="text-[var(--color-text)] font-semibold text-sm">{{ cat.name }}</p>
                  @if (cat.description) {
                    <p class="text-[var(--color-text-tertiary)] text-xs mt-0.5 line-clamp-1">{{ cat.description }}</p>
                  }
                </div>
              </div>
              <span class="badge" [class.badge-success]="cat.active" [class.badge-neutral]="!cat.active">
                {{ cat.active ? 'نشط' : 'غير نشط' }}
              </span>
            </div>

            <div class="flex items-center justify-between mt-auto pt-3 border-t border-[var(--color-border)]">
              <div></div>
              <div class="flex items-center gap-1">
                <button type="button" (click)="openEdit(cat)" class="btn btn-ghost btn-sm text-xs">
                  <span [innerHTML]="pencilIcon"></span>
                  تعديل
                </button>
              </div>
            </div>
          </div>
        }
      </div>
    }

    <!-- Levels section -->
    <div class="mt-10"></div>

    <div class="page-header">
      <div>
        <h1>المستويات</h1>
        <p>{{ levels().length }} مستوى</p>
      </div>
      <button type="button" (click)="openNewLevel()" class="btn btn-primary btn-sm">
        <span [innerHTML]="plusIcon"></span>
        مستوى جديد
      </button>
    </div>

    @if (levelLoading()) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3]; track _) {
          <div class="skeleton h-28"></div>
        }
      </div>
    } @else if (levels().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="bookIcon"></span>
        <h3>لا توجد مستويات بعد</h3>
        <p>أنشئ أول مستوى للبدء.</p>
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (l of levels(); track l.id) {
          <a [routerLink]="['/categories/levels', l.id, 'grades']" class="card p-5 flex flex-col hover:bg-[var(--color-surface-2)] transition-[background] duration-150 no-underline cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-primary-hover)]" [innerHTML]="bookIcon"></span>
                </div>
                <div>
                  <p class="text-[var(--color-text)] font-semibold text-sm">{{ l.name }}</p>
                  <p class="text-xs text-[var(--color-text-tertiary)] mt-0.5">{{ l.category?.name }}</p>
                  @if (l.description) {
                    <p class="text-[var(--color-text-tertiary)] text-xs mt-0.5 line-clamp-1">{{ l.description }}</p>
                  }
                </div>
              </div>
              <span class="badge" [class.badge-success]="l.active" [class.badge-neutral]="!l.active">
                {{ l.active ? 'نشط' : 'غير نشط' }}
              </span>
            </div>

            <div class="flex items-center justify-between mt-auto pt-3 border-t border-[var(--color-border)]">
              <span class="text-xs text-[var(--color-text-tertiary)]">{{ l._count?.courses ?? 0 }} دورة</span>
              <div class="flex items-center gap-1" (click)="$event.stopPropagation()">
                <button type="button" (click)="openEditLevel(l)" class="btn btn-ghost btn-sm text-xs">
                  <span [innerHTML]="pencilIcon"></span>
                  تعديل
                </button>
              </div>
            </div>
          </a>
        }
      </div>
    }

    @if (showLevelModal()) {
      <div class="modal-overlay" (click)="closeLevelModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ levelEditId() ? 'تعديل المستوى' : 'مستوى جديد' }}</h2>
            <button type="button" (click)="closeLevelModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>

          @if (levelError()) {
            <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3 mb-4">
              <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
              <span class="text-[var(--color-danger)] text-sm">{{ levelError() }}</span>
            </div>
          }

          <form (ngSubmit)="saveLevel()" class="flex flex-col gap-4">
            <div>
              <label for="levelName" class="label">الاسم <span class="text-[var(--color-danger)]">*</span></label>
              <input id="levelName" type="text" required [(ngModel)]="levelFormName" name="levelName" class="input" placeholder="مثال: مبتدئ" />
            </div>
            <div>
              <label for="levelCategoryId" class="label">التصنيف <span class="text-[var(--color-danger)]">*</span></label>
              <select id="levelCategoryId" required [(ngModel)]="levelFormCategoryId" name="levelCategoryId" class="input">
                <option value="">-- اختر التصنيف --</option>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>
            <div>
              <label for="levelDesc" class="label">الوصف</label>
              <textarea id="levelDesc" [(ngModel)]="levelFormDescription" name="levelDesc" rows="3" class="input resize-none" placeholder="وصف المستوى..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="levelSaving()" class="btn btn-primary">
                @if (levelSaving()) {
                  <span class="animate-spin" [innerHTML]="spinnerIcon"></span>
                }
                {{ levelSaving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeLevelModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editId() ? 'تعديل التصنيف' : 'تصنيف جديد' }}</h2>
            <button type="button" (click)="closeModal()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>

          @if (error()) {
            <div class="flex items-center gap-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3 mb-4">
              <span class="text-[var(--color-danger)] shrink-0" [innerHTML]="alertIcon"></span>
              <span class="text-[var(--color-danger)] text-sm">{{ error() }}</span>
            </div>
          }

          <form (ngSubmit)="save()" class="flex flex-col gap-4">
            <div>
              <label for="catName" class="label">الاسم <span class="text-[var(--color-danger)]">*</span></label>
              <input id="catName" type="text" required [(ngModel)]="formName" name="catName" class="input" placeholder="مثال: العلوم" />
            </div>
            <div>
              <label for="catDesc" class="label">الوصف</label>
              <textarea id="catDesc" [(ngModel)]="formDescription" name="catDesc" rows="3" class="input resize-none" placeholder="وصف التصنيف..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) {
                  <span class="animate-spin" [innerHTML]="spinnerIcon"></span>
                }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeModal()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class CategoriesPage implements OnInit, OnDestroy {
  readonly #service = inject(CategoriesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly plusIcon = this.#ic(Plus, 16);
  protected readonly folderIcon = this.#ic(Folder, 20);
  protected readonly pencilIcon = this.#ic(Pencil, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly bookIcon = this.#ic(BookOpen, 20);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly categories = signal<Category[]>([]);
  protected readonly showModal = signal(false);
  protected readonly editId = signal<string | null>(null);

  protected formName = '';
  protected formDescription = '';

  protected readonly levelLoading = signal(true);
  protected readonly levelSaving = signal(false);
  protected readonly levelError = signal('');
  protected readonly levels = signal<Level[]>([]);
  protected readonly showLevelModal = signal(false);
  protected readonly levelEditId = signal<string | null>(null);

  protected levelFormName = '';
  protected levelFormCategoryId = '';
  protected levelFormDescription = '';

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      const [cats, lvls] = await Promise.all([
        this.#service.findAllCategories(),
        this.#service.findAllLevels(),
      ]);
      this.categories.set(cats);
      this.levels.set(lvls);
    } finally {
      this.loading.set(false);
      this.levelLoading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'categories') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  openNew(): void {
    this.editId.set(null);
    this.formName = '';
    this.formDescription = '';
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(cat: Category): void {
    this.editId.set(cat.id);
    this.formName = cat.name;
    this.formDescription = cat.description ?? '';
    this.error.set('');
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.error.set('');
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.error.set('');

    try {
      if (this.editId()) {
        const updated = await this.#service.updateCategory(this.editId()!, {
          name: this.formName,
          description: this.formDescription || undefined,
        });
        this.categories.update(list => list.map(c => c.id === updated.id ? updated : c));
      } else {
        const created = await this.#service.createCategory({
          name: this.formName,
          description: this.formDescription || undefined,
        });
        this.categories.update(list => [created, ...list]);
      }
      this.showModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  openNewLevel(): void {
    this.levelEditId.set(null);
    this.levelFormName = '';
    this.levelFormCategoryId = '';
    this.levelFormDescription = '';
    this.levelError.set('');
    this.showLevelModal.set(true);
  }

  openEditLevel(l: Level): void {
    this.levelEditId.set(l.id);
    this.levelFormName = l.name;
    this.levelFormCategoryId = l.categoryId;
    this.levelFormDescription = l.description ?? '';
    this.levelError.set('');
    this.showLevelModal.set(true);
  }

  closeLevelModal(): void {
    this.showLevelModal.set(false);
    this.levelError.set('');
  }

  async saveLevel(): Promise<void> {
    this.levelSaving.set(true);
    this.levelError.set('');

    try {
      if (this.levelEditId()) {
        const updated = await this.#service.updateLevel(this.levelEditId()!, {
          name: this.levelFormName,
          categoryId: this.levelFormCategoryId || undefined,
          description: this.levelFormDescription || undefined,
        });
        this.levels.update(list => list.map(l => l.id === updated.id ? updated : l));
      } else {
        const created = await this.#service.createLevel({
          name: this.levelFormName,
          categoryId: this.levelFormCategoryId,
          description: this.levelFormDescription || undefined,
        });
        this.levels.update(list => [created, ...list]);
      }
      this.showLevelModal.set(false);
    } catch (err: unknown) {
      this.levelError.set(getErrorMsg(err));
    } finally {
      this.levelSaving.set(false);
    }
  }
}
