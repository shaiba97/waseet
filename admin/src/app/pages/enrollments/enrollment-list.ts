import { Component, inject, signal, computed, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { EnrollmentsService } from '../../services/enrollments.service';
import { lucideIcon } from '../../utils/lucide';
import { CheckCircle } from 'lucide';
import type { IconNode } from 'lucide';
import type { Enrollment, EnrollmentStatus } from '../../models';

@Component({
  selector: 'app-enrollment-list',
  imports: [DatePipe],
  templateUrl: './enrollment-list.html',
})
export class EnrollmentListPage implements OnInit, OnDestroy {
  readonly #enrollments = inject(EnrollmentsService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly checkIcon = this.#ic(CheckCircle, 32);

  protected readonly loading = signal(true);
  protected readonly enrollments = signal<Enrollment[]>([]);
  protected readonly statusFilter = signal<EnrollmentStatus | 'all'>('all');

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      this.enrollments.set(await this.#enrollments.myEnrollments());
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'enrollments') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected readonly statusLabels: Record<string, string> = {
    all: 'الكل',
    active: 'نشط',
    completed: 'مكتمل',
    dropped: 'ملغي',
  };

  protected filterLabel(opt: string): string {
    return this.statusLabels[opt] || opt;
  }

  protected readonly filtered = computed(() => {
    const filter = this.statusFilter();
    if (filter === 'all') return this.enrollments();
    return this.enrollments().filter(e => e.status === filter);
  });

  protected setFilter(status: string): void {
    this.statusFilter.set(status as EnrollmentStatus | 'all');
  }

  protected statusBadge(status: EnrollmentStatus): string {
    switch (status) {
      case 'active': return 'badge-success';
      case 'completed': return 'badge-primary';
      case 'dropped': return 'badge-danger';
    }
  }

  async updateStatus(id: string, status: EnrollmentStatus): Promise<void> {
    try {
      await this.#enrollments.update(id, { status });
      this.enrollments.update(list =>
        list.map(e => e.id === id ? { ...e, status } : e)
      );
    } catch { /* ignore */ }
  }
}
