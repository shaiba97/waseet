import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SubscriptionsService } from '../services/subscriptions.service';

export const plansGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const subscriptions = inject(SubscriptionsService);

  if (!auth.isAuthenticated()) return true;

  try {
    const { active } = await subscriptions.checkActive();
    if (active) return router.parseUrl('/');
  } catch {
    // if check fails, allow access
  }
  return true;
};
