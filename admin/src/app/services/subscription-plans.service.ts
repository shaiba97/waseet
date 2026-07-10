import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { SubscriptionPlan, CreatePlanDto, UpdatePlanDto } from '../models';

@Injectable({ providedIn: 'root' })
export class SubscriptionPlansService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/admin/subscription-plans';

  findAll(): Promise<SubscriptionPlan[]> {
    return firstValueFrom(this.#http.get<SubscriptionPlan[]>(this.#baseUrl));
  }

  create(data: CreatePlanDto): Promise<SubscriptionPlan> {
    return firstValueFrom(this.#http.post<SubscriptionPlan>(this.#baseUrl, data));
  }

  update(id: string, data: UpdatePlanDto): Promise<SubscriptionPlan> {
    return firstValueFrom(this.#http.patch<SubscriptionPlan>(`${this.#baseUrl}/${id}`, data));
  }

  remove(id: string): Promise<void> {
    return firstValueFrom(this.#http.delete<void>(`${this.#baseUrl}/${id}`));
  }
}
