import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface RevenueSummary {
  totalRevenue: number;
  activeSubscriptions: number;
  monthRevenue: number;
  pendingSubscriptions: number;
  cancellationRequests: number;
}

export interface RevenueDataPoint {
  period: string;
  revenue: number;
  count: number;
}

export interface RevenueByPeriod {
  groupBy: string;
  totalRevenue: number;
  totalSubscriptions: number;
  data: RevenueDataPoint[];
}

@Service()
export class FinancialAnalyticsService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/admin/subscriptions/revenue';

  async getSummary(): Promise<RevenueSummary> {
    return firstValueFrom(this.#http.get<RevenueSummary>(`${this.#baseUrl}/summary`));
  }

  async getByPeriod(groupBy: string): Promise<RevenueByPeriod> {
    return firstValueFrom(this.#http.get<RevenueByPeriod>(
      `${this.#baseUrl}/by-period?groupBy=${groupBy}`
    ));
  }
}
