import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CategoriesService } from '../../services/categories.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { Plus, FolderOpen, Pencil, X, AlertCircle, LoaderCircle, ArrowLeft, ChevronLeft } from 'lucide';
import type { IconNode } from 'lucide';
import type { Category, Subcategory } from '../../models';

@Component({
  selector: 'app-subcategories',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a routerLink="/categories" class="link">التصنيفات</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ categoryName() }}</span>
        </div>
        <h1>التصنيفات الفرعية</h1>
        <p>{{ subcategories().length }} تصنيف فرعي</p>
      </div>
      <button type="button" (click)="openNew()" class="btn btn-primary btn-sm">
        <span [innerHTML]="plusIcon"></span>
        تصنيف فرعي جديد
      </button>
    </div>

    @if (loading()) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3]; track _) {
          <div class="skeleton h-32"></div>
        }
      </div>
    } @else if (subcategories().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="folderIcon"></span>
        <h3>لا توجد تصنيفات فرعية بعد</h3>
        <p>أضف تصنيفاً فرعياً إلى {{ categoryName() }}.</p>
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (sub of subcategories(); track sub.id) {
          <a [routerLink]="['/categories', categoryId(), 'subcategories', sub.id, 'subjects']" class="card p-5 flex flex-col hover:bg-[var(--color-surface-2)] transition-[background] duration-150 no-underline cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-[var(--color-accent-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-accent)]" [innerHTML]="folderIcon"></span>
                </div>
                <div>
                  <p class="text-[var(--color-text)] font-semibold text-sm">{{ sub.name }}</p>
                  @if (sub.description) {
                    <p class="text-[var(--color-text-tertiary)] text-xs mt-0.5 line-clamp-1">{{ sub.description }}</p>
                  }
                </div>
              </div>
              <span class="badge" [class.badge-success]="sub.active" [class.badge-neutral]="!sub.active">
                {{ sub.active ? 'نشط' : 'غير نشط' }}
              </span>
            </div>

            <div class="flex items-center justify-between mt-auto pt-3 border-t border-[var(--color-border)]">
              <span class="text-xs text-[var(--color-text-tertiary)]">{{ sub._count?.subjects ?? 0 }} مادة</span>
              <div class="flex items-center gap-1" (click)="$event.stopPropagation()">
                <button type="button" (click)="openEdit(sub)" class="btn btn-ghost btn-sm text-xs">
                  <span [innerHTML]="pencilIcon"></span>
                  تعديل
                </button>
                <span class="text-[var(--color-text-tertiary)]" [innerHTML]="arrowIcon"></span>
              </div>
            </div>
          </a>
        }
      </div>
    }

    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editId() ? 'تعديل التصنيف الفرعي' : 'تصنيف فرعي جديد' }}</h2>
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
              <label for="subName" class="label">الاسم <span class="text-[var(--color-danger)]">*</span></label>
              <input id="subName" type="text" required [(ngModel)]="formName" name="subName" class="input" placeholder="مثال: الفيزياء" />
            </div>
            <div>
              <label for="subDesc" class="label">الوصف</label>
              <textarea id="subDesc" [(ngModel)]="formDescription" name="subDesc" rows="3" class="input resize-none" placeholder="وصف التصنيف الفرعي..."></textarea>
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
export class SubcategoriesPage implements OnInit, OnDestroy {
  readonly #service = inject(CategoriesService);
  readonly #route = inject(ActivatedRoute);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly plusIcon = this.#ic(Plus, 16);
  protected readonly folderIcon = this.#ic(FolderOpen, 20);
  protected readonly pencilIcon = this.#ic(Pencil, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly arrowIcon = this.#ic(ArrowLeft, 14);
  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly subcategories = signal<Subcategory[]>([]);
  protected readonly showModal = signal(false);
  protected readonly editId = signal<string | null>(null);
  protected readonly categoryId = signal('');
  protected readonly categoryName = signal('');

  protected formName = '';
  protected formDescription = '';

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    const catId = this.#route.snapshot.paramMap.get('categoryId') ?? '';
    this.categoryId.set(catId);

    try {
      const [cat, subs] = await Promise.all([
        this.#service.findCategoryById(catId),
        this.#service.findSubcategories(catId),
      ]);
      this.categoryName.set(cat?.name ?? catId);
      this.subcategories.set(subs);
    } finally {
      this.loading.set(false);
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

  openEdit(sub: Subcategory): void {
    this.editId.set(sub.id);
    this.formName = sub.name;
    this.formDescription = sub.description ?? '';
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
        const updated = await this.#service.updateSubcategory(this.editId()!, {
          name: this.formName,
          description: this.formDescription || undefined,
        });
        this.subcategories.update(list => list.map(s => s.id === updated.id ? updated : s));
      } else {
        const created = await this.#service.createSubcategory({
          name: this.formName,
          categoryId: this.categoryId(),
          description: this.formDescription || undefined,
        });
        this.subcategories.update(list => [created, ...list]);
      }
      this.showModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }
}
