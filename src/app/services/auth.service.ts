
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  onAuthStateChanged
} from 'firebase/auth';

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private firebase = inject(FirebaseService);
  private router = inject(Router);

  private stopWatchingAccount: (() => void) | null = null;

  // =========================
  // REGISTER
  // =========================

  async register(
    firstName: string,
    lastName: string,
    age: number,
    email: string,
    password: string
  ): Promise<User> {

    const credential = await createUserWithEmailAndPassword(
      this.firebase.auth,
      email,
      password
    );

    const user = credential.user;

    await setDoc(doc(this.firebase.db, 'users', user.uid), {
      uid: user.uid,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      age: age,
      email: email.trim().toLowerCase(),
      role: 'user',
      isActive: true,
      createdAt: serverTimestamp()
    });

    return user;
  }

  // =========================
  // WAIT FOR AUTHENTICATION
  // =========================

  waitForAuth(): Promise<User | null> {

    return new Promise((resolve) => {

      const unsubscribe = onAuthStateChanged(
        this.firebase.auth,
        (user) => {
          unsubscribe();
          resolve(user);
        }
      );

    });
  }

  // =========================
  // CHECK ACCOUNT STATUS
  // =========================

  async checkAccountStatus(userId: string): Promise<boolean> {

    const userRef = doc(
      this.firebase.db,
      'users',
      userId
    );

    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      return false;
    }

    const userData = userSnapshot.data();

    return userData['isActive'] === true;
  }

  // =========================
  // LOGIN
  // =========================

  async login(email: string, password: string): Promise<User> {

    const credential = await signInWithEmailAndPassword(
      this.firebase.auth,
      email,
      password
    );

    const user = credential.user;

    try {

      const isActive = await this.checkAccountStatus(user.uid);

      if (!isActive) {
        throw new Error(
          'Your account has been deactivated. Please contact the administrator.'
        );
      }

      this.startAccountMonitoring(user.uid);

      return user;

    } catch (error) {

      await signOut(this.firebase.auth);

      throw error;
    }
  }

  // =========================
  // MONITOR ACCOUNT STATUS
  // =========================

  watchAccountStatus(userId: string): () => void {

    const userRef = doc(
      this.firebase.db,
      'users',
      userId
    );

    const unsubscribe = onSnapshot(
      userRef,
      async (snapshot) => {

        if (!snapshot.exists()) {
          await this.logout();
          return;
        }

        const userData = snapshot.data();

        if (userData['isActive'] !== true) {
          await this.logout();
        }

      },
      async (error) => {

        console.error('ACCOUNT STATUS ERROR:', error);

        await this.logout();
      }
    );

    return unsubscribe;
  }

  // =========================
  // START ACCOUNT MONITORING
  // =========================

  startAccountMonitoring(userId: string): void {

    if (this.stopWatchingAccount) {
      this.stopWatchingAccount();
    }

    this.stopWatchingAccount = this.watchAccountStatus(userId);
  }

  // =========================
  // CURRENT USER
  // =========================

  getCurrentUser() {
    return this.firebase.auth.currentUser;
  }

  // =========================
  // LOGOUT
  // =========================

  async logout(): Promise<void> {

    if (this.stopWatchingAccount) {
      this.stopWatchingAccount();
      this.stopWatchingAccount = null;
    }

    await signOut(this.firebase.auth);

    await this.router.navigate(['/login']);
  }

}
