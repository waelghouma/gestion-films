
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { doc, getDoc } from 'firebase/firestore';

import { AuthService } from '../services/auth.service';
import { FirebaseService } from '../services/firebase.service';

export const adminGuard: CanActivateFn = async () => {

  const authService = inject(AuthService);
  const firebase = inject(FirebaseService);
  const router = inject(Router);

  try {

    const user = await authService.waitForAuth();

    if (!user) {
      return router.createUrlTree(['/login']);
    }

    const userRef = doc(firebase.db, 'users', user.uid);
    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      await authService.logout();
      return router.createUrlTree(['/login']);
    }

    const userData = userSnapshot.data();

    if (userData['isActive'] !== true) {
      await authService.logout();
      return router.createUrlTree(['/login']);
    }

    if (userData['role'] !== 'admin') {
      return router.createUrlTree(['/movies']);
    }

    authService.startAccountMonitoring(user.uid);

    return true;

  } catch (error) {

    console.error('ADMIN GUARD ERROR:', error);

    return router.createUrlTree(['/login']);
  }
};
