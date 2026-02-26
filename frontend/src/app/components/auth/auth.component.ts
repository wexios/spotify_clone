import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-auth',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.css'
})
export class AuthComponent implements OnInit {
    private authService = inject(AuthService);
    private router = inject(Router);

    isLogin = true;
    isLoading = false;
    errorMessage = '';

    username = '';
    email = '';
    password = '';

    ngOnInit() {
        this.isLogin = this.router.url.includes('login');
        if (this.authService.isLoggedIn) {
            this.router.navigate(['/']);
        }
    }

    toggleMode() {
        this.isLogin = !this.isLogin;
        this.errorMessage = '';
        const route = this.isLogin ? '/login' : '/register';
        this.router.navigate([route], { replaceUrl: true });
    }

    onSubmit() {
        this.isLoading = true;
        this.errorMessage = '';

        if (this.isLogin) {
            this.authService.login({ email: this.email, password: this.password }).subscribe({
                next: () => {
                    this.router.navigate(['/']);
                },
                error: (err) => {
                    this.errorMessage = err.error || 'Login failed.';
                    this.isLoading = false;
                }
            });
        } else {
            this.authService.register({ username: this.username, email: this.email, password: this.password }).subscribe({
                next: () => {
                    // Auto login after register
                    this.authService.login({ email: this.email, password: this.password }).subscribe(() => {
                        this.router.navigate(['/']);
                    });
                },
                error: (err) => {
                    this.errorMessage = err.error || 'Registration failed.';
                    this.isLoading = false;
                }
            });
        }
    }
}
