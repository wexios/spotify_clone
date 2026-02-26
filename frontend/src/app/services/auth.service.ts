import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';

interface AuthResponse {
    token: string;
    username: string;
    email: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private jwtHelper = new JwtHelperService();
    private apiUrl = 'http://localhost:5000/api/auth';

    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        this.checkToken();
    }

    private checkToken() {
        const token = localStorage.getItem('token');
        if (token && !this.jwtHelper.isTokenExpired(token)) {
            this.currentUserSubject.next(this.jwtHelper.decodeToken(token));
        } else {
            this.logout();
        }
    }

    register(userData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, userData);
    }

    login(credentials: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(res => {
                localStorage.setItem('token', res.token);
                localStorage.setItem('username', res.username);
                this.currentUserSubject.next(this.jwtHelper.decodeToken(res.token));
            })
        );
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        this.currentUserSubject.next(null);
    }

    get isLoggedIn(): boolean {
        const token = localStorage.getItem('token');
        return token ? !this.jwtHelper.isTokenExpired(token) : false;
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }
}
