import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Category } from '../models';

const BASE = 'http://localhost:5001/v1';

@Service()
export class CategoriesService {
  readonly #http = inject(HttpClient);

  findAll(): Promise<Category[]> {
    return firstValueFrom(this.#http.get<Category[]>(`${BASE}/courses`));
  }

  getCategories(): Promise<Category[]> {
    return firstValueFrom(this.#http.get<Category[]>(`${BASE}/categories`));
  }
}
