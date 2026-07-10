import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface CurrencyRate {
  id: string | null;
  usdToSdg: number;
  active: boolean;
  createdAt: string;
}

@Service()
export class CurrencyRatesService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/admin/currency-rates';

  findCurrent(): Promise<CurrencyRate> {
    return firstValueFrom(this.#http.get<CurrencyRate>(`${this.#baseUrl}/current`));
  }

  findAll(): Promise<CurrencyRate[]> {
    return firstValueFrom(this.#http.get<CurrencyRate[]>(this.#baseUrl));
  }

  create(usdToSdg: number): Promise<CurrencyRate> {
    return firstValueFrom(this.#http.post<CurrencyRate>(this.#baseUrl, { usdToSdg }));
  }
}
