import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Enrollment } from '../models';

const BASE = 'http://localhost:5001/v1';

@Service()
export class EnrollmentsService {
  readonly #http = inject(HttpClient);

  getMyEnrollments(): Promise<Enrollment[]> {
    return firstValueFrom(this.#http.get<Enrollment[]>(`${BASE}/enrollments/my`));
  }

  enroll(courseId: string): Promise<Enrollment> {
    return firstValueFrom(this.#http.post<Enrollment>(`${BASE}/enrollments`, { courseId }));
  }
}
