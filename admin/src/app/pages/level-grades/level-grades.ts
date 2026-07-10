import { Component, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CategoriesService } from '../../services/categories.service';
import { lucideIcon } from '../../utils/lucide';
import { GraduationCap, ChevronLeft } from 'lucide';
import type { IconNode } from 'lucide';
import type { Grade } from '../../models';

@Component({
  selector: 'app-level-grades',
  imports: [RouterLink],
  template: `
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 text-sm text-[var(--color-text-tertiary)] mb-1">
          <a routerLink="/categories" class="link">التصنيفات</a>
          <span [innerHTML]="chevronIcon"></span>
          <span>{{ levelName() }}</span>
        </div>
        <h1>صفوف المستوى</h1>
        <p>{{ grades().length }} صف</p>
      </div>
    </div>

    @if (loading()) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (_ of [1,2,3]; track _) {
          <div class="skeleton h-28"></div>
        }
      </div>
    } @else if (grades().length === 0) {
      <div class="empty-state">
        <span [innerHTML]="gradIcon"></span>
        <h3>لا توجد صفوف في هذا المستوى</h3>
        <a routerLink="/categories" class="btn btn-primary btn-sm mt-2">العودة للتصنيفات</a>
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (g of grades(); track g.id) {
          <a [routerLink]="['/categories/grades', g.id, 'subjects']" class="card p-5 flex flex-col hover:bg-[var(--color-surface-2)] transition-[background] duration-150 no-underline cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                  <span class="text-[var(--color-primary-hover)]" [innerHTML]="gradIcon"></span>
                </div>
                <div>
                  <p class="text-[var(--color-text)] font-semibold text-sm">{{ g.name }}</p>
                  @if (g.description) {
                    <p class="text-[var(--color-text-tertiary)] text-xs mt-0.5 line-clamp-1">{{ g.description }}</p>
                  }
                </div>
              </div>
              <span class="badge" [class.badge-success]="g.active" [class.badge-neutral]="!g.active">
                {{ g.active ? 'نشط' : 'غير نشط' }}
              </span>
            </div>

            <div class="flex items-center justify-between mt-auto pt-3 border-t border-[var(--color-border)]">
              <span class="text-xs text-[var(--color-text-tertiary)]">{{ g._count?.subjects ?? 0 }} مادة</span>
            </div>
          </a>
        }
      </div>
    }
  `,
})
export class LevelGradesPage implements OnInit, OnDestroy {
  readonly #route = inject(ActivatedRoute);
  readonly #service = inject(CategoriesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  #ic = (icon: IconNode, size: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));
  protected readonly gradIcon = this.#ic(GraduationCap, 20);
  protected readonly chevronIcon = this.#ic(ChevronLeft, 14);

  protected readonly grades = signal<Grade[]>([]);
  protected readonly loading = signal(true);
  protected readonly levelName = signal('');

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    const levelId = this.#route.snapshot.paramMap.get('levelId') ?? '';
    if (!levelId) return;
    try {
      const [grades, levels] = await Promise.all([
        this.#service.findGradesByLevel(levelId),
        this.#service.findAllLevels(),
      ]);
      this.grades.set(grades);
      const level = levels.find(l => l.id === levelId);
      if (level) this.levelName.set(level.name);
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
}
