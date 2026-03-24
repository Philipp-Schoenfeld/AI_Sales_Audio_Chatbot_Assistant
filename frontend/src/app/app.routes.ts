import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { AuthGuard } from './guards/auth.guard';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { Page1Component } from './components/page-1/page-1.component';
import { Page2Component } from './components/page-2/page-2.component';
import { Page3Component } from './components/page-3/page-3.component';
import { SecretPage1Component } from './components/secret-page-1/secret-page-1.component';
import { GuestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { 
    path: 'login', component: LoginComponent,
    canActivate: [GuestGuard] 
  },
  { 
    path: 'register', component: RegisterComponent,
    canActivate: [GuestGuard]
  },
  {
    path: 'page-1',
    component: Page1Component,
  },
  {
    path: 'page-2',
    component: Page2Component,
  },
  {
    path: 'page-3',
    component: Page3Component,
  },
  {
    path: 'secret-page-1',
    component: SecretPage1Component,
    canActivate: [AuthGuard]
  },
  // Redirect all unknown routes to home
  { path: '**', redirectTo: 'home' }
];