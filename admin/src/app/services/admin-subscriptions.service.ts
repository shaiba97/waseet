import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Subscription } from '../models';

@Service()
export class AdminSubscriptionsService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/admin/subscriptions';

  async findPending(): Promise<Subscription[]> {
    return firstValueFrom(this.#http.get<Subscription[]>(`${this.#baseUrl}/pending`));
  }

  async getCancellationRequests(): Promise<Subscription[]> {
    return firstValueFrom(this.#http.get<Subscription[]>(`${this.#baseUrl}/cancellation-requests`));
  }

  async approve(id: string): Promise<Subscription> {
    return firstValueFrom(this.#http.post<Subscription>(`${this.#baseUrl}/${id}/approve`, {}));
  }

  async reject(id: string, reason?: string): Promise<Subscription> {
    return firstValueFrom(this.#http.post<Subscription>(`${this.#baseUrl}/${id}/reject`, { reason }));
  }

  async reviewCancellation(id: string, approve: boolean, refundReceipt?: string): Promise<Subscription> {
    return firstValueFrom(this.#http.post<Subscription>(`${this.#baseUrl}/${id}/review-cancellation`, { approve, refundReceipt }));
  }
}
