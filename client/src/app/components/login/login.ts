import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);
  private cartService = inject(CartService);

  username = '';
  password = '';
  firstName = '';
  lastName = '';
  errorMessage = '';
  isRegisterMode = false;

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  private isLettersOnly(value: string): boolean {
    return /^[a-zA-Z\u0080-\uFFFF]+$/.test(value);
  }
  private apiUrl = 'http://localhost:5034/api/Users';

  onSubmit(): void {
    if (this.isRegisterMode) {
      this.register();
    } else {
      this.login();
    }
  }

  login(): void {
    this.http.post<any>(`${this.apiUrl}/login`, {
      userName: this.username,
      password: this.password
    }).subscribe({
      next: (user) => {
        if (user) {
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('username', user.userName);
          localStorage.setItem('userId', user.userId.toString());
          localStorage.setItem('isAdmin', user.isAdmin.toString());
          localStorage.setItem('firstName', user.firstName);
          localStorage.setItem('lastName', user.lastName);
          this.authService['isLoggedInSubject'].next(true);
          
          // טען את הסל - אם יש ב-localStorage ישמור בשרת, אחרת יטען מהשרת
          setTimeout(() => {
            const localCart = localStorage.getItem('cart');
            if (localCart) {
              // יש סל מקומי - שמור אותו בשרת
              this.cartService.reloadCart();
            } else {
              // אין סל מקומי - טען מהשרת
              this.cartService.reloadCart();
            }
          }, 100);
          
          this.router.navigate(['/home']);
        } else {
          this.errorMessage = 'User not found. Please register.';
          this.isRegisterMode = true;
        }
      },
      error: () => {
        this.errorMessage = 'User not found. Please register.';
        this.isRegisterMode = true;
      }
    });
  }

  register(): void {
    if (!this.firstName || !this.lastName || !this.password || !this.username) {
      this.errorMessage = 'Please fill all fields';
      return;
    }
    if (!this.isValidEmail(this.username)) {
      this.errorMessage = 'Username must be a valid email address';
      return;
    }
    if (!this.isLettersOnly(this.firstName)) {
      this.errorMessage = 'First name must contain letters only';
      return;
    }
    if (!this.isLettersOnly(this.lastName)) {
      this.errorMessage = 'Last name must contain letters only';
      return;
    }

    this.http.post<any>(this.apiUrl, {
      userName: this.username,
      password: this.password,
      firstName: this.firstName,
      lastName: this.lastName
    }).subscribe({
      next: (user) => {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', user.userName);
        localStorage.setItem('userId', user.userId.toString());
        localStorage.setItem('isAdmin', user.isAdmin.toString());
        localStorage.setItem('firstName', user.firstName);
        localStorage.setItem('lastName', user.lastName);
        this.authService['isLoggedInSubject'].next(true);
        this.router.navigate(['/home']);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }

  switchMode(): void {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
  }
}
