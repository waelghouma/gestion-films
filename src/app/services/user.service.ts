
import { Injectable, inject } from '@angular/core';
import {
  doc,
  getDoc,
  updateDoc
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

export interface UserProfile {
  uid: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  role: string;
  isActive: boolean;
  photoBase64?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly firebase = inject(FirebaseService);

  async getUserProfile(uid: string): Promise<UserProfile | null> {
    console.log('FIRESTORE: starting request');

    try {
      const userRef = doc(this.firebase.db, 'users', uid);
      const snapshot = await getDoc(userRef);

      console.log('FIRESTORE: document exists:', snapshot.exists());

      if (!snapshot.exists()) {
        return null;
      }

      return snapshot.data() as UserProfile;

    } catch (error) {
      console.error('FIRESTORE ERROR:', error);
      throw error;
    }
  }

  async updateUserPhoto(
    uid: string,
    photoBase64: string
  ): Promise<void> {
    const userRef = doc(this.firebase.db, 'users', uid);

    await updateDoc(userRef, {
      photoBase64: photoBase64
    });
  }
}
