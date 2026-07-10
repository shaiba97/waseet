import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Lesson } from '../models';

const BASE = 'http://localhost:5001/v1';

@Service()
export class CurriculumService {
  readonly #http = inject(HttpClient);

  findLessonById(id: string): Promise<Lesson> {
    return firstValueFrom(this.#http.get<Lesson>(`${BASE}/lessons/${id}`));
  }
}
