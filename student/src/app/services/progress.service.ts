import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const BASE = 'http://localhost:5001/v1';

@Service()
export class ProgressService {
  readonly #http = inject(HttpClient);

  getCourseProgress(courseId: string): Promise<{ completedLessons: number; totalLessons: number; percentage: number }> {
    return firstValueFrom(this.#http.get<{ completedLessons: number; totalLessons: number; percentage: number }>(`${BASE}/progress?courseId=${courseId}`));
  }

  updateProgress(lessonId: string, data: { completed: boolean }): Promise<void> {
    return firstValueFrom(this.#http.post<void>(`${BASE}/progress/${lessonId}`, data));
  }

  getLessonProgress(lessonId: string): Promise<{ completed: boolean; progressPercentage?: number }> {
    return firstValueFrom(this.#http.get<{ completed: boolean; progressPercentage?: number }>(`${BASE}/progress/${lessonId}`));
  }
}
