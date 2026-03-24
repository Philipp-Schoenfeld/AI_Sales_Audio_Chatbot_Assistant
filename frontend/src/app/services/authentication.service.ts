import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, tap, timer, switchMap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../models/User';
import { UserInfo } from '../models/UserInfo';
import { Router } from '@angular/router';
import { WebService } from './web.service';
import { LoginRequestDTO } from '../models/dto/LoginRequestDTO';
import { LoginResponseDTO } from '../models/dto/LoginResponseDTO';
import { RegisterRequestDTO } from '../models/dto/RegisterRequestDTO';
import { RegisterResponseDTO } from '../models/dto/RegisterResponseDTO';
import { TokenValidationResponseDTO } from '../models/dto/TokenValidationResponseDTO';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private currentUser: User | null = null;
  private currentUserInfoSubject = new BehaviorSubject<UserInfo | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private refreshTimer: any;
  private readonly REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
  
  // Flag to track if initial authentication check has happened
  private hasInitialized = false;

  private webService = inject(WebService);
  private router = inject(Router);

  constructor() {
    this.initializeAuthentication().subscribe();
  }

  public getUser(): User | null {
    return this.currentUser;
  }

  public getUserInfo(): Observable<UserInfo | null> {
    return this.currentUserInfoSubject.asObservable();
  }

  public setUser(username: string): void {
    this.currentUser = { username };
    this.isAuthenticatedSubject.next(true);
    this.fetchUserInfo();
    this.startTokenRefresh();
  }

  public clearUser(): void {
    this.currentUser = null;
    this.isAuthenticatedSubject.next(false);
    this.currentUserInfoSubject.next(null);
    this.stopTokenRefresh();
  }

  public isAuthenticated(): Observable<boolean> {
    return this.validateToken();
  }

  public get isAuthenticated$(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  // New getter to check if initialization has happened
  public get hasInitialized$(): boolean {
    return this.hasInitialized;
  }

  public initializeAuthentication(): Observable<boolean> {
    return this.validateToken().pipe(
      tap((isAuthenticated) => {
        this.isAuthenticatedSubject.next(isAuthenticated);
        this.hasInitialized = true; // Set flag after first check
        if (isAuthenticated) {
          this.fetchUserInfo();
          this.startTokenRefresh();
        }
      })
    );
  }

  public login(
    email: string,
    password: string,
    rememberMe: boolean = false
  ): Observable<LoginResponseDTO> {
    return this.webService
      .post<LoginRequestDTO, LoginResponseDTO>('users/auth/login', {
        email,
        password,
        remember_me: rememberMe,
      })
      .pipe(
        tap((response) => {
          console.log('Raw JSON response:', JSON.stringify(response));
          console.log('Parsed response object:', response);
          this.setUser(response.username);
        })
      );
  }

  public register(
    email: string,
    username: string,
    password: string
  ): Observable<RegisterResponseDTO> {
    return this.webService
      .post<RegisterRequestDTO, RegisterResponseDTO>(
        'users/auth/register',
        { email, username, password }
      )
      .pipe(
        tap((response) => {
          this.setUser(response.username);
        })
      );
  }

  public validateToken(): Observable<boolean> {
    return this.webService
      .get<TokenValidationResponseDTO>('users/auth/validate-token')
      .pipe(
        map((response) => {
          if (response.valid && response.username) {
            if (!this.currentUser) {
              this.currentUser = { username: response.username };
              this.isAuthenticatedSubject.next(true);
              this.fetchUserInfo();
              this.startTokenRefresh();
            }
            return true;
          } else {
            this.clearUser();
            return false;
          }
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 0) {
            console.error(
              'A client-side or network error occurred:',
              error.error
            );
          } else {
            console.error(
              `Backend returned code ${error.status}, body was:`,
              error.error
            );
          }
          this.clearUser();
          return of(false);
        })
      );
  }

  public logout(): Observable<any> {
    return this.webService.post('users/auth/logout', {}).pipe(
      tap(() => {
        this.clearUser();
        this.router.navigate(['/login']);
      })
    );
  }

  public refreshToken(): Observable<boolean> {
    return this.webService
      .post<{}, LoginResponseDTO>('users/auth/refresh', {})
      .pipe(
        map((response) => {
          if (response.username) {
            if (this.currentUser) {
              this.currentUser.username = response.username;
            }
            return true;
          }
          return false;
        }),
        catchError((error) => {
          console.error('Token refresh failed:', error);
          this.clearUser();
          this.router.navigate(['/login']);
          return of(false);
        })
      );
  }

  private startTokenRefresh(): void {
    this.stopTokenRefresh();
    
    this.refreshTimer = timer(this.REFRESH_INTERVAL, this.REFRESH_INTERVAL)
      .pipe(
        switchMap(() => this.refreshToken())
      )
      .subscribe({
        next: (success) => {
          if (!success) {
            console.log('Token refresh failed, stopping refresh timer');
            this.stopTokenRefresh();
          }
        },
        error: (error) => {
          console.error('Token refresh error:', error);
          this.stopTokenRefresh();
        }
      });
  }

  private stopTokenRefresh(): void {
    if (this.refreshTimer) {
      this.refreshTimer.unsubscribe();
      this.refreshTimer = null;
    }
  }

  private fetchUserInfo(): void {
    if (this.currentUser) {
      this.webService
        .get<UserInfo>('users/auth/user-info')
        .pipe(
          tap((response) => console.log('User info response:', response)),
          catchError((error) => {
            console.error('Error fetching user info:', error);
            return of(null);
          })
        )
        .subscribe((userInfo) => {
          console.log('User info in subscribe:', userInfo);
          this.currentUserInfoSubject.next(userInfo);
        });
    }
  }

  ngOnDestroy(): void {
    this.stopTokenRefresh();
  }
}