import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

@Injectable({providedIn: 'root'})
export class AuthService {

  private apiUrl = 'http://localhost:9091/auth/login';

  constructor(private http: HttpClient) {}

login(loginData: LoginRequest): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(this.apiUrl,loginData).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }
}