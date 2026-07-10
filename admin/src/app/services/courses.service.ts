import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Course, CreateCourseDto, UpdateCourseDto, CourseObjective, CreateObjectiveDto, UpdateObjectiveDto } from '../models';

@Service()
export class CoursesService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/courses';

  async findAll(): Promise<Course[]> {
    return firstValueFrom(this.#http.get<Course[]>(this.#baseUrl));
  }

  async findById(id: string): Promise<Course> {
    return firstValueFrom(this.#http.get<Course>(`${this.#baseUrl}/${id}`));
  }

  async create(dto: CreateCourseDto): Promise<Course> {
    return firstValueFrom(this.#http.post<Course>(this.#baseUrl, dto));
  }

  async update(id: string, dto: UpdateCourseDto): Promise<Course> {
    return firstValueFrom(this.#http.patch<Course>(`${this.#baseUrl}/${id}`, dto));
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${this.#baseUrl}/${id}`));
  }

  // --- Objectives ---

  async findObjectives(courseId: string): Promise<CourseObjective[]> {
    return firstValueFrom(this.#http.get<CourseObjective[]>(`${this.#baseUrl}/${courseId}/objectives`));
  }

  async createObjective(courseId: string, dto: CreateObjectiveDto): Promise<CourseObjective> {
    return firstValueFrom(this.#http.post<CourseObjective>(`${this.#baseUrl}/${courseId}/objectives`, dto));
  }

  async updateObjective(objId: string, dto: UpdateObjectiveDto): Promise<CourseObjective> {
    return firstValueFrom(this.#http.patch<CourseObjective>(`${this.#baseUrl}/objectives/${objId}`, dto));
  }

  async removeObjective(objId: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${this.#baseUrl}/objectives/${objId}`));
  }
}
