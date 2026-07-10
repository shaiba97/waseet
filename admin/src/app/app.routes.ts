import type { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LayoutComponent } from './layout/layout';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.LoginPage) },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardPage) },
      { path: 'courses', loadComponent: () => import('./pages/courses/course-list').then(m => m.CourseListPage) },
      { path: 'courses/new', loadComponent: () => import('./pages/courses/course-form').then(m => m.CourseFormPage) },
      { path: 'courses/:id', loadComponent: () => import('./pages/courses/course-form').then(m => m.CourseFormPage) },
      { path: 'courses/:id/curriculum', loadComponent: () => import('./pages/curriculum/curriculum').then(m => m.CurriculumPage) },
      { path: 'courses/:id/curriculum/:lessonId', loadComponent: () => import('./pages/lesson/lesson').then(m => m.LessonPage) },
      { path: 'users', loadComponent: () => import('./pages/users/user-list').then(m => m.UserListPage) },
      { path: 'users/:id', loadComponent: () => import('./pages/users/user-detail').then(m => m.UserDetailPage) },
      { path: 'enrollments', loadComponent: () => import('./pages/enrollments/enrollment-list').then(m => m.EnrollmentListPage) },
      { path: 'subscription-plans', redirectTo: 'financial/plans', pathMatch: 'full' },
      { path: 'pending-subscriptions', redirectTo: 'financial/pending', pathMatch: 'full' },
      { path: 'bank-accounts', redirectTo: 'financial/accounts', pathMatch: 'full' },
      {
        path: 'financial',
        loadComponent: () => import('./pages/financial/financial').then(m => m.FinancialPage),
        children: [
          { path: '', redirectTo: 'plans', pathMatch: 'full' },
          { path: 'plans', loadComponent: () => import('./pages/subscription-plans/subscription-plans').then(m => m.SubscriptionPlansPage) },
          { path: 'rates', loadComponent: () => import('./pages/financial/currency-rate').then(m => m.CurrencyRatePage) },
          { path: 'pending', loadComponent: () => import('./pages/pending-subscriptions/pending-subscriptions').then(m => m.PendingSubscriptionsPage) },
          { path: 'revenue', loadComponent: () => import('./pages/financial/financial-revenue').then(m => m.FinancialRevenuePage) },
          { path: 'accounts', loadComponent: () => import('./pages/bank-accounts/bank-accounts').then(m => m.BankAccountsPage) },
        ],
      },
      { path: 'categories', loadComponent: () => import('./pages/categories/categories').then(m => m.CategoriesPage) },
      { path: 'categories/levels/:levelId/grades', loadComponent: () => import('./pages/level-grades/level-grades').then(m => m.LevelGradesPage) },
      { path: 'categories/grades/:gradeId/subjects', loadComponent: () => import('./pages/grade-subjects/grade-subjects').then(m => m.GradeSubjectsPage) },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile').then(m => m.ProfilePage) },
      { path: 'notifications', loadComponent: () => import('./pages/notifications/notifications').then(m => m.NotificationsPage) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsPage) },
    ],
  },
];
