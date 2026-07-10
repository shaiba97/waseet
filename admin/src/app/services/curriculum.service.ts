import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Section, Lesson, LessonItem, LessonDescription, LessonResource, CreateSectionDto, UpdateSectionDto, CreateLessonDto, UpdateLessonDto, CreateLessonItemDto, UpdateLessonItemDto, CreateLessonDescriptionDto, UpdateLessonDescriptionDto, CreateLessonResourceDto, UpdateLessonResourceDto } from '../models';

const BASE = 'http://localhost:5000/v1/admin/curriculum';

@Service()
export class CurriculumService {
  readonly #http = inject(HttpClient);

  // --- Sections ---

  async findSections(courseId: string): Promise<Section[]> {
    return firstValueFrom(this.#http.get<Section[]>(`${BASE}/sections?courseId=${courseId}`));
  }

  async createSection(dto: CreateSectionDto): Promise<Section> {
    return firstValueFrom(this.#http.post<Section>(`${BASE}/sections`, dto));
  }

  async updateSection(id: string, dto: UpdateSectionDto): Promise<Section> {
    return firstValueFrom(this.#http.patch<Section>(`${BASE}/sections/${id}`, dto));
  }

  async removeSection(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/sections/${id}`));
  }

  // --- Lessons ---

  async findLessons(sectionId: string): Promise<Lesson[]> {
    return firstValueFrom(this.#http.get<Lesson[]>(`${BASE}/lessons?sectionId=${sectionId}`));
  }

  async findLessonById(id: string): Promise<Lesson> {
    return firstValueFrom(this.#http.get<Lesson>(`${BASE}/lessons/${id}`));
  }

  async createLesson(dto: CreateLessonDto): Promise<Lesson> {
    return firstValueFrom(this.#http.post<Lesson>(`${BASE}/lessons`, dto));
  }

  async updateLesson(id: string, dto: UpdateLessonDto): Promise<Lesson> {
    return firstValueFrom(this.#http.patch<Lesson>(`${BASE}/lessons/${id}`, dto));
  }

  async removeLesson(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/lessons/${id}`));
  }

  async reorderSections(ids: string[]): Promise<void> {
    await firstValueFrom(this.#http.post(`${BASE}/sections/reorder`, { ids }));
  }

  async reorderLessons(ids: string[]): Promise<void> {
    await firstValueFrom(this.#http.post(`${BASE}/lessons/reorder`, { ids }));
  }

  // --- Items ---

  async createItem(dto: CreateLessonItemDto): Promise<LessonItem> {
    return firstValueFrom(this.#http.post<LessonItem>(`${BASE}/items`, dto));
  }

  async updateItem(id: string, dto: UpdateLessonItemDto): Promise<LessonItem> {
    return firstValueFrom(this.#http.patch<LessonItem>(`${BASE}/items/${id}`, dto));
  }

  async removeItem(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/items/${id}`));
  }

  // --- Descriptions ---

  async createDescription(dto: CreateLessonDescriptionDto): Promise<LessonDescription> {
    return firstValueFrom(this.#http.post<LessonDescription>(`${BASE}/descriptions`, dto));
  }

  async updateDescription(id: string, dto: UpdateLessonDescriptionDto): Promise<LessonDescription> {
    return firstValueFrom(this.#http.patch<LessonDescription>(`${BASE}/descriptions/${id}`, dto));
  }

  async removeDescription(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/descriptions/${id}`));
  }

  // --- Resources ---

  async createResource(dto: CreateLessonResourceDto): Promise<LessonResource> {
    return firstValueFrom(this.#http.post<LessonResource>(`${BASE}/resources`, dto));
  }

  async updateResource(id: string, dto: UpdateLessonResourceDto): Promise<LessonResource> {
    return firstValueFrom(this.#http.patch<LessonResource>(`${BASE}/resources/${id}`, dto));
  }

  async removeResource(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/resources/${id}`));
  }
}
