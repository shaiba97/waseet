import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { AuthResponse, SignInDto, SignUpDto } from '../models';

const TOKEN_KEY = 'waseet_token';

function getStorage(): Storage | null {
  return typeof globalThis !== 'undefined' ? globalThis.localStorage ?? null : null;
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  return JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
}

@Service()
export class AuthService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/auth';

  get token(): string | null {
    return getStorage()?.getItem(TOKEN_KEY) ?? null;
  }

  get isAuthenticated(): boolean {
    const token = this.token;
    if (!token) return false;
    try {
      const payload = decodeJwtPayload(token);
      return (payload['exp'] as number) * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  get currentUserId(): string | null {
    const token = this.token;
    if (!token) return null;
    try {
      const payload = decodeJwtPayload(token);
      return payload['sub'] as string;
    } catch {
      return null;
    }
  }

  async signIn(dto: SignInDto): Promise<AuthResponse> {
    const res = await firstValueFrom(this.#http.post<AuthResponse>(`${this.#baseUrl}/signin`, dto));
    getStorage()?.setItem(TOKEN_KEY, res.access_token);
    return res;
  }

  async signUp(dto: SignUpDto): Promise<AuthResponse> {
    const res = await firstValueFrom(this.#http.post<AuthResponse>(`${this.#baseUrl}/signup`, dto));
    getStorage()?.setItem(TOKEN_KEY, res.access_token);
    return res;
  }

  signOut(): void {
    getStorage()?.removeItem(TOKEN_KEY);
  }
}
