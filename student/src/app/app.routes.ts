import type { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { plansGuard } from './guards/plans.guard';
import { LayoutComponent } from './layout/layout';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.LoginPage) },
  { path: 'signup', loadComponent: () => import('./pages/signup/signup').then(m => m.SignupPage) },
  { path: 'terms', loadComponent: () => import('./pages/terms/terms').then(m => m.TermsPage) },
  { path: 'privacy', loadComponent: () => import('./pages/privacy/privacy').then(m => m.PrivacyPage) },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', loadComponent: () => import('./pages/home/home').then(m => m.HomePage) },
      { path: 'courses', loadComponent: () => import('./pages/courses/course-list').then(m => m.CourseListPage) },
      { path: 'courses/:id', loadComponent: () => import('./pages/courses/course-detail').then(m => m.CourseDetailPage) },
      { path: 'courses/:id/learn', loadComponent: () => import('./pages/learn/learn').then(m => m.LearnPage), canActivate: [authGuard] },
      { path: 'courses/:id/learn/:lessonId', loadComponent: () => import('./pages/lesson/lesson-viewer').then(m => m.LessonViewerPage), canActivate: [authGuard] },
      { path: 'my-learning', loadComponent: () => import('./pages/my-learning/my-learning').then(m => m.MyLearningPage), canActivate: [authGuard] },
      { path: 'plans', loadComponent: () => import('./pages/plans/plans').then(m => m.PlansPage), canActivate: [plansGuard] },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile').then(m => m.ProfilePage), canActivate: [authGuard] },
      { path: 'notifications', loadComponent: () => import('./pages/notifications/notifications').then(m => m.NotificationsPage), canActivate: [authGuard] },
      { path: 'my-subscriptions', loadComponent: () => import('./pages/my-subscriptions/my-subscriptions').then(m => m.MySubscriptionsPage), canActivate: [authGuard] },
    ],
  },
];
