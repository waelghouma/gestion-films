import { Injectable, inject } from '@angular/core';
import {
  doc,
  getDoc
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
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly firebase = inject(FirebaseService);

  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const userRef = doc(this.firebase.db, 'users', uid);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.data() as UserProfile;
  }
}
