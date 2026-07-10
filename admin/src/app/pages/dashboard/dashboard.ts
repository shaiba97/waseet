import { Component, inject, signal, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CoursesService } from '../../services/courses.service';
import { CurriculumService } from '../../services/curriculum.service';
import { UsersService } from '../../services/users.service';
import { EnrollmentsService } from '../../services/enrollments.service';
import { FinancialAnalyticsService, RevenueSummary } from '../../services/financial-analytics.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { lucideIcon } from '../../utils/lucide';
import { Plus, Users, CheckCircle, DollarSign, TrendingUp } from 'lucide';
import type { IconNode } from 'lucide';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './dashboard.html',
})
export class DashboardPage implements OnInit {
  readonly #courses = inject(CoursesService);
  readonly #curriculum = inject(CurriculumService);
  readonly #users = inject(UsersService);
  readonly #enrollments = inject(EnrollmentsService);
  readonly #analytics = inject(FinancialAnalyticsService);
  readonly #ratesService = inject(CurrencyRatesService);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly plusIcon = this.#ic(Plus, 16);
  protected readonly usersIcon = this.#ic(Users, 16);
  protected readonly checkIcon = this.#ic(CheckCircle, 16);
  protected readonly dollarIcon = this.#ic(DollarSign, 16);
  protected readonly trendingIcon = this.#ic(TrendingUp, 16);

  protected readonly loading = signal(true);
  protected readonly sdgRate = signal(0);

  protected readonly stats = signal({
    courses: 0,
    lessons: 0,
    users: 0,
    enrollments: 0,
    activeEnrollments: 0,
  });

  protected readonly revenue = signal<RevenueSummary | null>(null);

  protected readonly recentCourses = signal<{ id: string; title: string; published: boolean; createdAt: string }[]>([]);

  async ngOnInit(): Promise<void> {
    try {
      const [courses, users, enrollments, rev, rate] = await Promise.all([
        this.#courses.findAll(),
        this.#users.findAll(),
        this.#enrollments.myEnrollments(),
        this.#analytics.getSummary(),
        this.#ratesService.findCurrent().catch(() => ({ usdToSdg: 0 })),
      ]);
      this.sdgRate.set(rate.usdToSdg || 0);

      const sections = await Promise.all(
        courses.slice(0, 50).map(c => this.#curriculum.findSections(c.id))
      );
      const totalLessons = sections.reduce((sum, secs) => sum + secs.reduce((s, sec) => s + (sec._count?.lessons ?? 0), 0), 0);

      this.stats.set({
        courses: courses.length,
        lessons: totalLessons,
        users: users.filter(u => u.role === 'student').length,
        enrollments: enrollments.length,
        activeEnrollments: enrollments.filter(e => e.status === 'active').length,
      });

      this.revenue.set(rev);

      this.recentCourses.set(
        (courses as any[])
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      );
    } finally {
      this.loading.set(false);
    }
  }
}
