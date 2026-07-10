import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Enrollment, CreateEnrollmentDto, UpdateEnrollmentDto } from '../models';

@Service()
export class EnrollmentsService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/enrollments';

  async findByCourse(courseId: string): Promise<Enrollment[]> {
    return firstValueFrom(this.#http.get<Enrollment[]>(`${this.#baseUrl}?courseId=${courseId}`));
  }

  async myEnrollments(): Promise<Enrollment[]> {
    return firstValueFrom(this.#http.get<Enrollment[]>(`${this.#baseUrl}/my`));
  }

  async create(dto: CreateEnrollmentDto): Promise<Enrollment> {
    return firstValueFrom(this.#http.post<Enrollment>(this.#baseUrl, dto));
  }

  async update(id: string, dto: UpdateEnrollmentDto): Promise<Enrollment> {
    return firstValueFrom(this.#http.patch<Enrollment>(`${this.#baseUrl}/${id}`, dto));
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${this.#baseUrl}/${id}`));
  }
}
