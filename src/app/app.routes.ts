
import type { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [

  // =========================
  // HOME
  // =========================

  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard]
  },

  // =========================
  // DEFAULT REDIRECT
  // =========================

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // =========================
  // REGISTER
  // =========================

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.page').then((m) => m.RegisterPage),
  },

  // =========================
  // LOGIN
  // =========================

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
  },

  // =========================
  // PROFILE
  // =========================

  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile.page').then((m) => m.ProfilePage),
    canActivate: [authGuard]
  },

  // =========================
  // ADMIN
  // =========================

  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin.page').then((m) => m.AdminPage),
    canActivate: [adminGuard]
  },

  // =========================
  // MOVIES
  // =========================

  {
    path: 'movies',
    loadComponent: () =>
      import('./pages/movies/movies.page').then((m) => m.MoviesPage),
    canActivate: [authGuard]
  },

  // =========================
  // FAVORITES
  // =========================

  {
    path: 'favorites',
    loadComponent: () =>
      import('./pages/favorites/favorites.page').then((m) => m.FavoritesPage),
    canActivate: [authGuard]
  },

  // =========================
  // MATCHES
  // =========================

  {
    path: 'matches',
    loadComponent: () =>
      import('./pages/matches/matches.page').then((m) => m.MatchesPage),
    canActivate: [authGuard]
  },

  // =========================
  // UNKNOWN ROUTES
  // =========================

  {
    path: '**',
    redirectTo: 'login'
  }

];
