import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CategoriesService } from '../../services/categories.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { Plus, Book, Pencil, X, AlertCircle, LoaderCircle, Check, ChevronLeft } from 'lucide';
import type { IconNode } from 'lucide';
import type { GradeSubject } from '../../models';

@Component({
  selector: 'app-grade-subjects',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a routerLink="/categories" class="link">التصنيفات</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ gradeName() }}</span>
        </div>
        <h1>مواد الصف</h1>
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
          <div class="skeleton h-20"></div>
        }
      </div>
    } @else if (subjects().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="bookIcon"></span>
        <h3>لا توجد مواد بعد</h3>
        <p>أضف أول مادة للصف.</p>
      </div>
    } @else {
      <div class="flex flex-col gap-2 max-w-xl">
        @for (s of subjects(); track s.id) {
          <div class="card p-4 flex items-center justify-between">
            @if (editingId() === s.id) {
              <div class="flex items-center gap-2 flex-1">
                <input type="text" [(ngModel)]="editName" name="editName" class="input flex-1" placeholder="اسم المادة" />
                <button type="button" (click)="saveEdit(s)" class="btn btn-primary btn-sm" [disabled]="!editName.trim()">
                  <span [innerHTML]="checkIcon"></span>
                </button>
                <button type="button" (click)="cancelEdit()" class="btn btn-ghost btn-sm">
                  <span [innerHTML]="xIcon"></span>
                </button>
              </div>
            } @else {
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-primary-hover)]" [innerHTML]="bookIcon"></span>
                </div>
                <span class="text-sm font-medium text-[var(--color-text)]">{{ s.name }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" (click)="openEdit(s)" class="btn btn-ghost btn-sm text-xs">
                  <span [innerHTML]="pencilIcon"></span>
                </button>
                <button type="button" (click)="remove(s.id)" class="btn btn-ghost btn-sm text-xs text-[var(--color-danger)]">
                  <span [innerHTML]="xIcon"></span>
                </button>
              </div>
            }
          </div>
        }
      </div>
    }

    @if (showForm()) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h2>مادة جديدة</h2>
            <button type="button" (click)="closeForm()" class="btn btn-ghost btn-sm p-1">
              <span [innerHTML]="xIcon"></span>
            </button>
          </div>

          <form (ngSubmit)="create()" class="flex flex-col gap-4">
            <div>
              <label for="subjectName" class="label">اسم المادة <span class="text-[var(--color-danger)]">*</span></label>
              <input id="subjectName" type="text" required [(ngModel)]="formName" name="subjectName" class="input" placeholder="مثال: رياضيات" />
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button type="submit" [disabled]="saving()" class="btn btn-primary">
                @if (saving()) {
                  <span class="animate-spin" [innerHTML]="spinnerIcon"></span>
                }
                {{ saving() ? 'جارٍ الحفظ' : 'حفظ' }}
              </button>
              <button type="button" (click)="closeForm()" class="btn btn-ghost">إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class GradeSubjectsPage implements OnInit, OnDestroy {
  readonly #route = inject(ActivatedRoute);
  readonly #service = inject(CategoriesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  #ic = (icon: IconNode, size: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));
  protected readonly plusIcon = this.#ic(Plus, 16);
  protected readonly bookIcon = this.#ic(Book, 16);
  protected readonly pencilIcon = this.#ic(Pencil, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly alertIcon = this.#ic(AlertCircle, 16);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 16);
  protected readonly chevronIcon = this.#ic(ChevronLeft, 14);
  protected readonly checkIcon = this.#ic(Check, 14);

  protected readonly subjects = signal<GradeSubject[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);

  protected formName = '';
  protected editName = '';
  protected gradeId = '';
  protected gradeName = signal('');

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    this.gradeId = this.#route.snapshot.paramMap.get('gradeId') ?? '';
    if (!this.gradeId) return;
    try {
      const [subjects, grades] = await Promise.all([
        this.#service.findGradeSubjects(this.gradeId),
        this.#service.findAllGrades(),
      ]);
      this.subjects.set(subjects);
      const grade = grades.find(g => g.id === this.gradeId);
      if (grade) this.gradeName.set(grade.name);
    } catch { /* ignore */ }
    this.loading.set(false);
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
    this.formName = '';
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  async create(): Promise<void> {
    if (!this.formName.trim()) return;
    this.saving.set(true);
    try {
      const created = await this.#service.createGradeSubject({ name: this.formName.trim(), gradeId: this.gradeId });
      this.subjects.update(list => [...list, created]);
      this.showForm.set(false);
    } catch { /* ignore */ }
    this.saving.set(false);
  }

  openEdit(s: GradeSubject): void {
    this.editingId.set(s.id);
    this.editName = s.name;
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editName = '';
  }

  async saveEdit(s: GradeSubject): Promise<void> {
    if (!this.editName.trim()) return;
    try {
      const updated = await this.#service.updateGradeSubject(s.id, { name: this.editName.trim() });
      this.subjects.update(list => list.map(x => x.id === updated.id ? updated : x));
      this.editingId.set(null);
      this.editName = '';
    } catch { /* ignore */ }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.#service.removeGradeSubject(id);
      this.subjects.update(list => list.filter(x => x.id !== id));
    } catch { /* ignore */ }
  }
}
