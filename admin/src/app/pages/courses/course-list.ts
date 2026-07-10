import { Component, inject, signal, computed, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
import { lucideIcon } from '../../utils/lucide';
import { Plus, Search, BookOpen } from 'lucide';
import type { IconNode } from 'lucide';
import type { Course } from '../../models';

@Component({
  selector: 'app-course-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './course-list.html',
})
export class CourseListPage implements OnInit, OnDestroy {
  readonly #courses = inject(CoursesService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly plusIcon = this.#ic(Plus, 14);
  protected readonly searchIcon = this.#ic(Search, 14);
  protected readonly bookIcon = this.#ic(BookOpen, 32);

  protected readonly loading = signal(true);
  protected readonly courses = signal<Course[]>([]);
  protected readonly search = signal('');

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      this.courses.set(await this.#courses.findAll());
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'courses') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected readonly filtered = computed(() => {
    const q = this.search().toLowerCase();
    if (!q) return this.courses();
    return this.courses().filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.category?.name?.toLowerCase().includes(q) ||
      c.level?.name?.toLowerCase().includes(q) ||
      c.grade?.name?.toLowerCase().includes(q) ||
      c.gradeSubject?.name?.toLowerCase().includes(q)
    );
  });

  protected async deleteCourse(id: string): Promise<void> {
    if (!confirm('هل أنت متأكد من حذف هذه الدورة؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
      await this.#courses.remove(id);
      this.courses.update(list => list.filter(c => c.id !== id));
    } catch { /* ignore */ }
  }
}
