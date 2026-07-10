import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Course } from '../models';

const BASE = 'http://localhost:5001/v1';

@Service()
export class CoursesService {
  readonly #http = inject(HttpClient);

  findAll(params?: { search?: string; categoryId?: string; levelId?: string; gradeId?: string }): Promise<Course[]> {
    let httpParams = new HttpParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v != null) httpParams = httpParams.set(k, v);
      }
    }
    return firstValueFrom(this.#http.get<Course[]>(`${BASE}/courses`, { params: httpParams }));
  }

  findById(id: string): Promise<Course> {
    return firstValueFrom(this.#http.get<Course>(`${BASE}/courses/${id}`));
  }
}
