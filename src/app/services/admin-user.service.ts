
import { Injectable, inject } from '@angular/core';

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

// User information displayed in the admin page
export interface AdminUser {
  uid: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  role: string;
  isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {

  private firebase = inject(FirebaseService);

  // =========================
  // GET ALL REGISTERED USERS
  // =========================

  async getAllUsers(): Promise<AdminUser[]> {

    const usersRef = collection(
      this.firebase.db,
      'users'
    );

    const usersQuery = query(
      usersRef,
      orderBy('firstName')
    );

    const snapshot = await getDocs(usersQuery);

    return snapshot.docs.map(document => ({
      uid: document.id,
      ...document.data()
    } as AdminUser));
  }

  // =========================
  // ACTIVATE / DEACTIVATE USER
  // =========================

  async updateUserStatus(
    userId: string,
    isActive: boolean
  ): Promise<void> {

    const userRef = doc(
      this.firebase.db,
      'users',
      userId
    );

    await updateDoc(userRef, {
      isActive: isActive
    });
  }

}
