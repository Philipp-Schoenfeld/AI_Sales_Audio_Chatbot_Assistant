import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

export type SupportedLanguage = 'en' | 'de';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private translateService = inject(TranslateService);
  
  private DEFAULT_LANGUAGE: SupportedLanguage = 'en';
  private readonly AVAILABLE_LANGUAGES: SupportedLanguage[] = ['en', 'de'];
  private currentLanguageSubject = new BehaviorSubject<SupportedLanguage>(this.DEFAULT_LANGUAGE);
  public currentLanguage$ = this.currentLanguageSubject.asObservable();
  
  constructor() {
    this.init();
  }
  
  private init(): void {
    const savedLanguage = localStorage.getItem('preferredLanguage') as SupportedLanguage;
    
    if (savedLanguage && this.AVAILABLE_LANGUAGES.includes(savedLanguage)) {
      this.setLanguage(savedLanguage);
    } else {
      const browserLang = navigator.language.substring(0, 2).toLowerCase() as SupportedLanguage;
      const language = this.AVAILABLE_LANGUAGES.includes(browserLang) ? browserLang : this.DEFAULT_LANGUAGE;
      this.setLanguage(language);
    }
  }
  
  public getCurrentLanguage(): SupportedLanguage {
    return this.currentLanguageSubject.getValue();
  }
  
  public getLanguageDisplay(): string {
    return this.getCurrentLanguage().toUpperCase();
  }
  
  public setLanguage(language: SupportedLanguage): void {
    if (!this.AVAILABLE_LANGUAGES.includes(language)) {
      language = this.DEFAULT_LANGUAGE;
    }
    
    this.translateService.use(language);
    localStorage.setItem('preferredLanguage', language);
    this.currentLanguageSubject.next(language);
    document.documentElement.lang = language;
  }
  
  public toggleLanguage(): void {
    const currentLang = this.getCurrentLanguage();
    const newLang: SupportedLanguage = currentLang === 'en' ? 'de' : 'en';
    this.setLanguage(newLang);
  }
}