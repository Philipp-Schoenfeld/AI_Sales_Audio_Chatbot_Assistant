import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { AuthenticationService } from '../services/authentication.service';

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {
  private authService = inject(AuthenticationService);
  private router = inject(Router);

  canActivate(): Observable<boolean | UrlTree> {
    // If initialization has happened, use local state
    if (this.authService.hasInitialized$) {
      return this.authService.isAuthenticated$.pipe(
        map(isAuthenticated => {
          if (isAuthenticated) {
            return this.router.createUrlTree(['/home']);
          } else {
            return true;
          }
        })
      );
    }
    
    // If initialization hasn't happened yet, wait for it
    return this.authService.initializeAuthentication().pipe(
      map(isAuthenticated => {
        if (isAuthenticated) {
          return this.router.createUrlTree(['/home']);
        } else {
          return true;
        }
      })
    );
  }
}