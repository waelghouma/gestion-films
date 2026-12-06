import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  User,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  serverTimestamp,
  
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private firebase = inject(FirebaseService);
  private router = inject(Router);

  // REGISTER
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
  // LOGIN
  async login(email: string, password: string): Promise<User> {

    const credential = await signInWithEmailAndPassword(
      this.firebase.auth,
      email,
      password
    );

    return credential.user;
  }
  getCurrentUser() {
    return this.firebase.auth.currentUser;
}

  // LOGOUT
  async logout(): Promise<void> {
    await signOut(this.firebase.auth);
    await this.router.navigate(['/login']);
  }

}
