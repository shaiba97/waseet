import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Progress, UpdateProgressDto, CourseProgress } from '../models';

@Service()
export class ProgressService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/progress';

  async upsert(lessonId: string, dto: UpdateProgressDto): Promise<Progress> {
    return firstValueFrom(this.#http.post<Progress>(`${this.#baseUrl}/${lessonId}`, dto));
  }

  async getCourseProgress(courseId: string): Promise<CourseProgress> {
    return firstValueFrom(this.#http.get<CourseProgress>(`${this.#baseUrl}?courseId=${courseId}`));
  }

  async findOne(lessonId: string): Promise<Progress | null> {
    return firstValueFrom(this.#http.get<Progress>(`${this.#baseUrl}/${lessonId}`));
  }
}
