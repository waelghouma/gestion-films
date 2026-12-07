
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  try {
    const user = await authService.waitForAuth();

    if (!user) {
      return router.createUrlTree(['/login']);
    }

    const isActive = await authService.checkAccountStatus(user.uid);

    if (!isActive) {
      await authService.logout();
      return router.createUrlTree(['/login']);
    }

    authService.startAccountMonitoring(user.uid);

    return true;

  } catch (error) {
    console.error('AUTH GUARD ERROR:', error);
    return router.createUrlTree(['/login']);
  }
};
