import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faCube,
  faLanguage,
  faMoon,
  faSun,
  faBars,
} from '@fortawesome/free-solid-svg-icons';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import { TranslateModule } from '@ngx-translate/core';
import { AuthenticationService } from '../../services/authentication.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule, TranslateModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  faCube = faCube;
  faLanguage = faLanguage;
  faMoon = faMoon;
  faSun = faSun;
  faBars = faBars;
  isDarkMode = false;
  currentLanguage: 'en' | 'de' = 'en';
  isAuthenticated = false;

  private languageService = inject(LanguageService);
  private themeService = inject(ThemeService);
  private authService = inject(AuthenticationService);
  private router = inject(Router);
  private authSubscription: Subscription = new Subscription();

  ngOnInit() {
    this.authSubscription = this.authService.isAuthenticated$.subscribe(
      (isAuthenticated) => {
        this.isAuthenticated = isAuthenticated;
      }
    );
  }

  ngOnDestroy() {
    this.authSubscription.unsubscribe();
  }

  toggleLanguage() {
    this.currentLanguage = this.currentLanguage === 'en' ? 'de' : 'en';
    this.languageService.setLanguage(this.currentLanguage);
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    this.themeService.toggleTheme();
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/']);
    });
  }
}