import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AuthResponse,
  RegisterRequest,
  RegisterResponse,
  UserResponse,
} from '../interface/model';
import { Observable, switchMap, tap } from 'rxjs';
import { LoginRequest } from '../index.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly Base = 'http://localhost:8181/api/auth';
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';

  private _user = signal<UserResponse | null>(null);
  private _isLoggedIn = signal<boolean>(false);
  private _isInitialized = signal<boolean>(false);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = this._isLoggedIn.asReadonly();
  readonly isInitialized = this._isInitialized.asReadonly();
  readonly role = computed(() => this._user()?.role ?? null);

  constructor() {
    this.initAuth();
  }

  private initAuth(): void {
    // Step 1: instant UI from cache.
    const cached = localStorage.getItem('currentUser');
    if (cached) {
      try {
        this._user.set(JSON.parse(cached) as UserResponse);
        this._isLoggedIn.set(true);
      } catch {
        localStorage.removeItem('currentUser');
      }
    }

    // Step 2: verify with backend (httpOnly cookie is sent by browser).
    this.fetchProfile().subscribe({
      next: (user) => {
        this._user.set(user);
        this._isLoggedIn.set(true);
        localStorage.setItem('currentUser', JSON.stringify(user));
        this._isInitialized.set(true);
      },
      error: (err: HttpErrorResponse) => {
        // Keep cached login on reload (offline, cookie hiccup, or temporary backend issue).
        if (cached) {
          this._isInitialized.set(true);
          return;
        }

        this.clear();
        this._isInitialized.set(true);
      },
    });
  }

  fetchProfile(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.Base}/me`, {
      withCredentials: true,
    });
  }

  login(req: LoginRequest, autoRedirect: boolean = true): Observable<UserResponse> {
    return this.http
      .post<AuthResponse>(`${this.Base}/login`, req, { withCredentials: true })
      .pipe(
        tap((tokens) => this.storeTokens(tokens)),
        switchMap(() => this.fetchProfile()),
        tap((user) => {
          localStorage.setItem('currentUser', JSON.stringify(user));
          this._user.set(user);
          this._isLoggedIn.set(true);
          this._isInitialized.set(true);

          if (autoRedirect) {
            this.redirectByRole(user.role);
          }
        }),
      );
  }

  register(req: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.Base}/register`, req, {
      withCredentials: true,
    });
  }

  logout(): Observable<string> {
    return this.http
      .post<string>(`${this.Base}/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => {
          this.clear();
          localStorage.removeItem('currentUser');
          this.router.navigate(['/login']);
        }),
      );
  }

  refresh(): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.Base}/refresh`, {}, {
        withCredentials: true,
      })
      .pipe(tap((tokens) => this.storeTokens(tokens)));
  }

  redirectByRole(role: string) {
    if (role === 'ADMIN') this.router.navigate(['/admin']);
    else if (role === 'SELLER') this.router.navigate(['/seller']);
    else this.router.navigate(['/customer']);
  }

  hasRole(...roles: string[]): boolean {
    const current = this._user()?.role;
    return !!current && roles.includes(current);
  }

  getAccessToken(): string | null {
    const cookieToken = this.getCookie('accessToken');
    if (cookieToken) {
      if (localStorage.getItem(this.ACCESS_TOKEN_KEY) !== cookieToken) {
        localStorage.setItem(this.ACCESS_TOKEN_KEY, cookieToken);
      }
      return cookieToken;
    }

    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  private getCookie(name: string): string | null {
    const all = typeof document !== 'undefined' ? document.cookie : '';
    if (!all) return null;

    const encoded = encodeURIComponent(name) + '=';
    const pair = all.split(';').map((p) => p.trim()).find((p) => p.startsWith(encoded));
    if (!pair) return null;

    return decodeURIComponent(pair.substring(encoded.length));
  }

  private storeTokens(tokens: Partial<AuthResponse> | null | undefined): void {
    if (!tokens) return;

    if (tokens.accessToken) {
      localStorage.setItem(this.ACCESS_TOKEN_KEY, tokens.accessToken);
    }

    if (tokens.refreshToken) {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
    }
  }

  clear() {
    this._user.set(null);
    this._isLoggedIn.set(false);
    this._isInitialized.set(true);
    localStorage.removeItem('currentUser');
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }
}
