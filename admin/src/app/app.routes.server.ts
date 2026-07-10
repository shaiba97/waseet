import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'courses', renderMode: RenderMode.Client },
  { path: 'courses/new', renderMode: RenderMode.Client },
  { path: 'courses/:id', renderMode: RenderMode.Client },
  { path: 'courses/:id/curriculum', renderMode: RenderMode.Client },
  { path: 'courses/:id/curriculum/:lessonId', renderMode: RenderMode.Client },
  { path: 'users', renderMode: RenderMode.Client },
  { path: 'users/:id', renderMode: RenderMode.Client },
  { path: 'enrollments', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
