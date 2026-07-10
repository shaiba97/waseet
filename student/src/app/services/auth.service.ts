import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { User, SignUpDto, SignInDto, AuthResponse } from '../models';

const BASE = 'http://localhost:5001/v1';

@Service()
export class AuthService {
  readonly #http = inject(HttpClient);
  readonly #router = inject(Router);

  readonly user = signal<User | null>(null);
  readonly isAuthenticated = signal(false);

  constructor() {
    if (typeof localStorage !== 'undefined') {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        try { this.user.set(JSON.parse(userStr)); this.isAuthenticated.set(true); } catch { this.clear(); }
      }
    }
  }

  async signUp(dto: SignUpDto): Promise<void> {
    const res = await firstValueFrom(this.#http.post<AuthResponse>(`${BASE}/auth/signup`, dto));
    this.setSession(res);
  }

  async signIn(dto: SignInDto): Promise<void> {
    const res = await firstValueFrom(this.#http.post<AuthResponse>(`${BASE}/auth/signin`, dto));
    this.setSession(res);
  }

  signOut(): void {
    this.clear();
    this.#router.navigateByUrl('/login');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  async updateProfile(data: Partial<{ fullName: string; email: string }>): Promise<void> {
    const res = await firstValueFrom(this.#http.patch<User>(`${BASE}/users/profile`, data));
    this.user.set(res);
    localStorage.setItem('user', JSON.stringify(res));
  }

  async deleteAccount(): Promise<void> {
    await firstValueFrom(this.#http.delete(`${BASE}/users/profile`));
    this.clear();
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem('token', res.access_token);
    localStorage.setItem('user', JSON.stringify(res.user));
    this.user.set(res.user);
    this.isAuthenticated.set(true);
  }

  private clear(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user.set(null);
    this.isAuthenticated.set(false);
  }
}
