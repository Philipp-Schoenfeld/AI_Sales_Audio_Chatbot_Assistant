import { Component, inject } from '@angular/core';
import { AuthenticationService } from '../../services/authentication.service';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faSignInAlt,
  faUserPlus,
  faEye,
  faEyeSlash,
} from '@fortawesome/free-solid-svg-icons';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { tap, map, catchError, of, Observable } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    TranslateModule,
    RouterLink,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  faSignInAlt = faSignInAlt;
  faUserPlus = faUserPlus;
  faEye = faEye;
  faEyeSlash = faEyeSlash;

  loginForm: FormGroup;
  errorMessage = '';
  loginResult$: Observable<string | null> = of(null);
  showPassword = false;

  private fb = inject(FormBuilder);
  private authService = inject(AuthenticationService);
  private translateService = inject(TranslateService);
  private router = inject(Router);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false],
    });
  }

  get email() {
    return this.loginForm.get('email');
  }
  get password() {
    return this.loginForm.get('password');
  }
  get rememberMe() {
    return this.loginForm.get('rememberMe');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;
    this.authService
      .login(email, password, rememberMe)
      .pipe(
        tap(() => {
          this.router.navigate(['/home']);
        }),
        map(() => null),
        catchError((error) => {
          const message = error.error?.msg || 'Login failed. Please try again.';
          return of(message);
        })
      )
      .subscribe((errorMessage) => {
        this.loginResult$ = of(errorMessage);
      });
  }
}
