import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { SubscriptionPlan, Subscription, BankAccount } from '../models/subscription.model';

const BASE = 'http://localhost:5001/v1';

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  readonly #http = inject(HttpClient);

  getPlans(): Promise<SubscriptionPlan[]> {
    return firstValueFrom(this.#http.get<SubscriptionPlan[]>(`${BASE}/student/subscription-plans`));
  }

  getMySubscriptions(): Promise<Subscription[]> {
    return firstValueFrom(this.#http.get<Subscription[]>(`${BASE}/student/subscriptions`));
  }

  purchase(planId: string, paymentReference?: string, paymentReceipt?: string): Promise<Subscription> {
    return firstValueFrom(this.#http.post<Subscription>(`${BASE}/student/subscriptions/purchase`, { planId, paymentReference, paymentReceipt }));
  }

  requestCancellation(id: string, reason: string, refundAccountNumber: string, refundAccountHolderName: string): Promise<Subscription> {
    return firstValueFrom(this.#http.post<Subscription>(`${BASE}/student/subscriptions/${id}/cancel-request`, { reason, refundAccountNumber, refundAccountHolderName }));
  }

  getBankAccounts(): Promise<BankAccount[]> {
    return firstValueFrom(this.#http.get<BankAccount[]>(`${BASE}/student/bank-accounts`));
  }

  checkActive(): Promise<{ active: boolean; subscription?: Subscription }> {
    return firstValueFrom(this.#http.get<{ active: boolean; subscription?: Subscription }>(`${BASE}/student/subscriptions/active`));
  }
}
