import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CategoriesService } from '../../services/categories.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { Plus, Book, Pencil, X, AlertCircle, LoaderCircle, ChevronLeft } from 'lucide';
import type { IconNode } from 'lucide';
import type { Subject } from '../../models';

@Component({
  selector: 'app-subjects',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a routerLink="/categories" class="link">التصنيفات</a>
          <span [innerHTML]="chevronIcon"></span>
          <a [routerLink]="['/categories', categoryId(), 'subcategories']" class="link">{{ categoryName() }}</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ subcategoryName() }}</span>
        </div>
        <h1>المواد</h1>
        <p>{{ subjects().length }} مادة</p>
      </div>
      <button type="button" (click)="openNew()" class="btn btn-primary btn-sm">
        <span [innerHTML]="plusIcon"></span>
        مادة جديدة
      </button>
    </div>

    @if (loading()) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3]; track _) {
          <div class="skeleton h-28"></div>
        }
      </div>
    } @else if (subjects().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="bookIcon"></span>
        <h3>لا توجد مواد بعد</h3>
        <p>أضف مادة إلى {{ subcategoryName() }}.</p>
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (subj of subjects(); track subj.id) {
          <div class="card p-5 flex flex-col">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-[var(--color-warning-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-warning)]" [innerHTML]="bookIcon"></span>
                </div>
                <div>
                  <p class="text-[var(--color-text)] font-semibold text-sm">{{ subj.name }}</p>
                  @if (subj.description) {
                    <p class="text-[var(--color-text-tertiary)] text-xs mt-0.5 line-clamp-1">{{ subj.description }}</p>
                  }
                </div>
              </div>
              <span class="badge" [class.badge-success]="subj.active" [class.badge-neutral]="!subj.active">
                {{ subj.active ? 'نشط' : 'غير نشط' }}
              </span>
            </div>

            <div class="flex items-center gap-2 mt-auto pt-3 border-t border-[var(--color-border)]">
              <button type="button" (click)="openEdit(subj)" class="btn btn-ghost btn-sm text-xs">
                <span [innerHTML]="pencilIcon"></span>
                تعديل
              </button>
            </div>
          </div>
        }
      </div>
    }

    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>{{ editId() ? 'تعديل المادة' : 'مادة جديدة' }}</h2>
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
              <label for="subjName" class="label">الاسم <span class="text-[var(--color-danger)]">*</span></label>
              <input id="subjName" type="text" required [(ngModel)]="formName" name="subjName" class="input" placeholder="مثال: الرياضيات" />
            </div>
            <div>
              <label for="subjDesc" class="label">الوصف</label>
              <textarea id="subjDesc" [(ngModel)]="formDescription" name="subjDesc" rows="3" class="input resize-none" placeholder="وصف المادة..."></textarea>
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
export class SubjectsPage implements OnInit, OnDestroy {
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
  protected readonly bookIcon = this.#ic(Book, 20);
  protected readonly pencilIcon = this.#ic(Pencil, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly subjects = signal<Subject[]>([]);
  protected readonly showModal = signal(false);
  protected readonly editId = signal<string | null>(null);
  protected readonly categoryId = signal('');
  protected readonly categoryName = signal('');
  protected readonly subcategoryId = signal('');
  protected readonly subcategoryName = signal('');

  protected formName = '';
  protected formDescription = '';

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    const catId = this.#route.snapshot.paramMap.get('categoryId') ?? '';
    const subId = this.#route.snapshot.paramMap.get('id') ?? '';
    this.categoryId.set(catId);
    this.subcategoryId.set(subId);

    try {
      const [sub, items] = await Promise.all([
        this.#service.findSubcategoryById(subId),
        this.#service.findSubjects(subId),
      ]);
      this.subcategoryName.set(sub?.name ?? subId);
      this.categoryName.set(sub?.category?.name ?? catId);
      this.subjects.set(items);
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

  openEdit(subj: Subject): void {
    this.editId.set(subj.id);
    this.formName = subj.name;
    this.formDescription = subj.description ?? '';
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
        const updated = await this.#service.updateSubject(this.editId()!, {
          name: this.formName,
          description: this.formDescription || undefined,
        });
        this.subjects.update(list => list.map(s => s.id === updated.id ? updated : s));
      } else {
        const created = await this.#service.createSubject({
          name: this.formName,
          subcategoryId: this.subcategoryId(),
          description: this.formDescription || undefined,
        });
        this.subjects.update(list => [created, ...list]);
      }
      this.showModal.set(false);
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }
}
