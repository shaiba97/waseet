import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { UsersService } from '../../services/users.service';
import { lucideIcon } from '../../utils/lucide';
import { ArrowLeft, Mail, Calendar, BookOpen, BarChart3, CreditCard, User as UserLucide, LoaderCircle, Eye } from 'lucide';
import type { IconNode } from 'lucide';
import type { User } from '../../models';

type TabId = 'enrollments' | 'performances' | 'subscriptions' | 'personal';

@Component({
  selector: 'app-user-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './user-detail.html',
  host: { 'class': 'block' },
})
export class UserDetailPage implements OnInit {
  readonly #route = inject(ActivatedRoute);
  readonly #users = inject(UsersService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly backIcon = this.#ic(ArrowLeft, 16);
  protected readonly mailIcon = this.#ic(Mail, 14);
  protected readonly calendarIcon = this.#ic(Calendar, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 16);

  protected readonly user = signal<User | null>(null);
  protected readonly enrollments = signal<any[]>([]);
  protected readonly subscriptions = signal<any[]>([]);
  protected readonly progress = signal<any[]>([]);
  protected readonly loading = signal(true);
  protected readonly tab = signal<TabId>('enrollments');
  protected readonly receiptUrl = signal<string | null>(null);

  protected readonly isStudent = computed(() => this.user()?.role === 'student');

  protected readonly tabs = computed(() => {
    if (this.isStudent()) {
      return [
        { id: 'enrollments' as TabId, label: 'التسجيلات', icon: this.#ic(BookOpen, 16) },
        { id: 'performances' as TabId, label: 'الأداء', icon: this.#ic(BarChart3, 16) },
        { id: 'subscriptions' as TabId, label: 'الاشتراكات', icon: this.#ic(CreditCard, 16) },
        { id: 'personal' as TabId, label: 'المعلومات الشخصية', icon: this.#ic(UserLucide, 16) },
      ];
    }
    return [
      { id: 'personal' as TabId, label: 'المعلومات الشخصية', icon: this.#ic(UserLucide, 16) },
    ];
  });

  async ngOnInit(): Promise<void> {
    const id = this.#route.snapshot.paramMap.get('id');
    if (!id) return;
    try {
      const [user, enrollments, subscriptions, progress] = await Promise.all([
        this.#users.findById(id),
        this.#users.findUserEnrollments(id),
        this.#users.findUserSubscriptions(id),
        this.#users.findUserProgress(id),
      ]);
      this.user.set(user);
      this.enrollments.set(enrollments);
      this.subscriptions.set(subscriptions);
      this.progress.set(progress);
      if (user.role !== 'student') {
        this.tab.set('personal');
      }
    } finally {
      this.loading.set(false);
    }
  }

  protected statusBadge(status: string): string {
    switch (status) {
      case 'active': return 'badge-success';
      case 'completed': return 'badge-primary';
      case 'pending': return 'badge-warning';
      case 'cancelled':
      case 'dropped': return 'badge-danger';
      case 'expired': return 'badge-neutral';
      default: return 'badge-neutral';
    }
  }

  protected statusLabel(status: string): string {
    const labels: Record<string, string> = {
      active: 'نشط',
      completed: 'مكتمل',
      pending: 'قيد الانتظار',
      cancelled: 'ملغي',
      dropped: 'ملغي',
      expired: 'منتهي',
    };
    return labels[status] || status;
  }

  protected showReceipt(url: string): void {
    this.receiptUrl.set(url);
  }

  protected closeReceipt(): void {
    this.receiptUrl.set(null);
  }

  protected courseProgress(courseId: string) {
    const courseProgress = this.progress().filter(
      p => p.lesson?.section?.course?.id === courseId
    );
    const completed = courseProgress.filter(p => p.completed).length;
    const total = courseProgress.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  }

  protected get coursesWithProgress() {
    const map = new Map<string, { id: string; title: string }>();
    for (const p of this.progress()) {
      const course = p.lesson?.section?.course;
      if (course && !map.has(course.id)) {
        map.set(course.id, course);
      }
    }
    return Array.from(map.values());
  }

  protected userInitial(): string {
    const u = this.user();
    return u?.fullName?.charAt(0)?.toUpperCase() || u?.email?.charAt(0)?.toUpperCase() || 'U';
  }

  protected roleLabel(): string {
    const u = this.user();
    if (!u) return '';
    const labels: Record<string, string> = { student: 'طالب', admin: 'مشرف' };
    return labels[u.role || 'student'] || u.role || '';
  }
}
