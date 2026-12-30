import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/api.models';

const STORAGE_KEY = 'smart_appointment_auth';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly state = signal<AuthResponse | null>(this.readStorage());

  readonly user = computed(() => this.state());
  readonly token = computed(() => this.state()?.token ?? null);
  readonly role = computed(() => this.state()?.role ?? null);
  readonly isAdmin = computed(() => this.role()?.toLowerCase() === 'admin');
  readonly isAuthenticated = computed(() => {
    const current = this.state();
    if (!current?.token) return false;
    if (!current.expiresAtUtc) return true;
    const expiresAt = new Date(current.expiresAtUtc).getTime();
    return Number.isNaN(expiresAt) ? true : expiresAt > Date.now();
  });

  constructor(private readonly http: HttpClient) {}

  register(payload: RegisterPayload) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/api/Auth/register`, {
        ...payload,
        phoneNumber: payload.phoneNumber?.trim() || null
      })
      .pipe(tap((res) => this.save(res)));
  }

  login(payload: LoginPayload) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/api/Auth/login`, payload)
      .pipe(tap((res) => this.save(res)));
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem(STORAGE_KEY);
    }
    this.state.set(null);
  }

  private save(res: AuthResponse) {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
    }
    this.state.set(res);
  }

  private readStorage(): AuthResponse | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  }
}
