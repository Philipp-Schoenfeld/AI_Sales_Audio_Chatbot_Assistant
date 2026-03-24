import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faSignInAlt,
  faUserPlus,
  IconDefinition,
  faEyeSlash,
  faEye,
} from '@fortawesome/free-solid-svg-icons';
import { AuthenticationService } from '../../services/authentication.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TranslateModule,
    FontAwesomeModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  public faSignInAlt: IconDefinition = faSignInAlt;
  public faUserPlus: IconDefinition = faUserPlus;
  public faEyeSlash = faEyeSlash;
  public faEye = faEye;

  public email: string = '';
  public username: string = '';
  public password: string = '';
  public repeatPassword: string = '';
  public errorMessage: string = '';
  public successMessage: string = '';
  public isLoading: boolean = false;
  public showPassword: boolean = false;
  public showRepeatPassword: boolean = false;

  constructor(
    private authenticationService: AuthenticationService,
    private translateService: TranslateService,
    private router: Router
  ) {}

  public register(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authenticationService
      .register(this.email, this.username, this.password)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Registration successful! Redirecting...';
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 1500);
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error && error.error.msg) {
            this.errorMessage = error.error.msg;
          } else {
            this.errorMessage = 'Registration failed. Please try again.';
          }
        }
      });
  }

  private validateForm(): boolean {
    if (!this.email || !this.username || !this.password) {
      this.errorMessage = 'All fields are required';
      return false;
    }

    if (!this.isValidEmail(this.email)) {
      this.errorMessage = 'Please enter a valid email address';
      return false;
    }

    if (this.username.length < 3) {
      this.errorMessage = 'Username must be at least 3 characters';
      return false;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return false;
    }

    if (this.password !== this.repeatPassword) {
      this.errorMessage = 'Passwords do not match';
      return false;
    }

    this.errorMessage = '';
    return true;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  public togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  public toggleRepeatPasswordVisibility(): void {
    this.showRepeatPassword = !this.showRepeatPassword;
  }
}