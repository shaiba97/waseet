import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Category, Subcategory, Subject, Grade, Level, GradeSubject, CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto, CreateSubjectDto, UpdateSubjectDto } from '../models';

const BASE = 'http://localhost:5000/v1/admin/categories';

@Service()
export class CategoriesService {
  readonly #http = inject(HttpClient);

  async findAllCategories(): Promise<Category[]> {
    return firstValueFrom(this.#http.get<Category[]>(BASE));
  }

  async findCategoryById(id: string): Promise<Category> {
    return firstValueFrom(this.#http.get<Category>(`${BASE}/${id}`));
  }

  async createCategory(dto: CreateCategoryDto): Promise<Category> {
    return firstValueFrom(this.#http.post<Category>(BASE, dto));
  }

  async updateCategory(id: string, dto: UpdateCategoryDto): Promise<Category> {
    return firstValueFrom(this.#http.patch<Category>(`${BASE}/${id}`, dto));
  }

  async removeCategory(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/${id}`));
  }

  async findSubcategories(categoryId: string): Promise<Subcategory[]> {
    return firstValueFrom(this.#http.get<Subcategory[]>(`${BASE}/subcategories?categoryId=${categoryId}`));
  }

  async findSubcategoryById(id: string): Promise<Subcategory> {
    return firstValueFrom(this.#http.get<Subcategory>(`${BASE}/subcategories/${id}`));
  }

  async createSubcategory(dto: CreateSubcategoryDto): Promise<Subcategory> {
    return firstValueFrom(this.#http.post<Subcategory>(`${BASE}/subcategories`, dto));
  }

  async updateSubcategory(id: string, dto: UpdateSubcategoryDto): Promise<Subcategory> {
    return firstValueFrom(this.#http.patch<Subcategory>(`${BASE}/subcategories/${id}`, dto));
  }

  async removeSubcategory(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/subcategories/${id}`));
  }

  async findSubjects(subcategoryId: string): Promise<Subject[]> {
    return firstValueFrom(this.#http.get<Subject[]>(`${BASE}/subjects?subcategoryId=${subcategoryId}`));
  }

  async findSubjectById(id: string): Promise<Subject> {
    return firstValueFrom(this.#http.get<Subject>(`${BASE}/subjects/${id}`));
  }

  async createSubject(dto: CreateSubjectDto): Promise<Subject> {
    return firstValueFrom(this.#http.post<Subject>(`${BASE}/subjects`, dto));
  }

  async updateSubject(id: string, dto: UpdateSubjectDto): Promise<Subject> {
    return firstValueFrom(this.#http.patch<Subject>(`${BASE}/subjects/${id}`, dto));
  }

  async removeSubject(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/subjects/${id}`));
  }

  async findAllGrades(): Promise<Grade[]> {
    return firstValueFrom(this.#http.get<Grade[]>(`${BASE}/grades`));
  }

  async findGradesByLevel(levelId: string): Promise<Grade[]> {
    return firstValueFrom(this.#http.get<Grade[]>(`${BASE}/grades/by-level?levelId=${levelId}`));
  }

  async createGrade(dto: { name: string; levelId: string; description?: string; imageUrl?: string }): Promise<Grade> {
    return firstValueFrom(this.#http.post<Grade>(`${BASE}/grades`, dto));
  }

  async updateGrade(id: string, dto: { name?: string; levelId?: string; description?: string; imageUrl?: string; active?: boolean }): Promise<Grade> {
    return firstValueFrom(this.#http.patch<Grade>(`${BASE}/grades/${id}`, dto));
  }

  async removeGrade(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/grades/${id}`));
  }

  async findGradeSubjects(gradeId: string): Promise<GradeSubject[]> {
    return firstValueFrom(this.#http.get<GradeSubject[]>(`${BASE}/grade-subjects?gradeId=${gradeId}`));
  }

  async createGradeSubject(dto: { name: string; gradeId: string }): Promise<GradeSubject> {
    return firstValueFrom(this.#http.post<GradeSubject>(`${BASE}/grade-subjects`, dto));
  }

  async updateGradeSubject(id: string, dto: { name?: string; active?: boolean }): Promise<GradeSubject> {
    return firstValueFrom(this.#http.patch<GradeSubject>(`${BASE}/grade-subjects/${id}`, dto));
  }

  async removeGradeSubject(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/grade-subjects/${id}`));
  }

  async findAllLevels(): Promise<Level[]> {
    return firstValueFrom(this.#http.get<Level[]>(`${BASE}/levels`));
  }

  async findLevelsByCategory(categoryId: string): Promise<Level[]> {
    return firstValueFrom(this.#http.get<Level[]>(`${BASE}/levels/by-category?categoryId=${categoryId}`));
  }

  async createLevel(dto: { name: string; categoryId: string; description?: string; imageUrl?: string }): Promise<Level> {
    return firstValueFrom(this.#http.post<Level>(`${BASE}/levels`, dto));
  }

  async updateLevel(id: string, dto: { name?: string; categoryId?: string; description?: string; imageUrl?: string; active?: boolean }): Promise<Level> {
    return firstValueFrom(this.#http.patch<Level>(`${BASE}/levels/${id}`, dto));
  }

  async removeLevel(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/levels/${id}`));
  }
}
