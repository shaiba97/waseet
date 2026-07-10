import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { User, CreateUserDto, UpdateUserDto, UpdateProfileDto } from '../models';
import type { Enrollment } from '../models';
import type { Subscription } from '../models';

export interface UserProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  progress_percentage: number | null;
  time_spent_seconds: number | null;
  updated_at: string;
  lesson: {
    id: string;
    title: string;
    section: {
      id: string;
      course: { id: string; title: string };
    };
  };
}

@Service()
export class UsersService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/users';

  async findAll(): Promise<User[]> {
    return firstValueFrom(this.#http.get<User[]>(this.#baseUrl));
  }

  async findById(id: string): Promise<User> {
    return firstValueFrom(this.#http.get<User>(`${this.#baseUrl}/${id}`));
  }

  async findUserEnrollments(id: string): Promise<Enrollment[]> {
    return firstValueFrom(this.#http.get<Enrollment[]>(`${this.#baseUrl}/${id}/enrollments`));
  }

  async findUserSubscriptions(id: string): Promise<Subscription[]> {
    return firstValueFrom(this.#http.get<Subscription[]>(`${this.#baseUrl}/${id}/subscriptions`));
  }

  async findUserProgress(id: string): Promise<UserProgress[]> {
    return firstValueFrom(this.#http.get<UserProgress[]>(`${this.#baseUrl}/${id}/progress`));
  }

  async create(dto: CreateUserDto): Promise<User> {
    return firstValueFrom(this.#http.post<User>(this.#baseUrl, dto));
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    return firstValueFrom(this.#http.patch<User>(`${this.#baseUrl}/${id}`, dto));
  }

  async getProfile(): Promise<User> {
    return firstValueFrom(this.#http.get<User>(`${this.#baseUrl}/profile`));
  }

  async updateProfile(dto: UpdateProfileDto): Promise<User> {
    return firstValueFrom(this.#http.patch<User>(`${this.#baseUrl}/profile`, dto));
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${this.#baseUrl}/${id}`));
  }
}
