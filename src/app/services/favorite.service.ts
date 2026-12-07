
import { Injectable, inject } from '@angular/core';

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private firebase = inject(FirebaseService);

  async getFavorites(userId: string): Promise<string[]> {

    const favoritesRef = collection(this.firebase.db, 'favorites');

    const q = query(
      favoritesRef,
      where('userId', '==', userId)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(document => document.data()['movieId']);
  }

  async addFavorite(userId: string, movieId: string): Promise<void> {

    const favoritesRef = collection(this.firebase.db, 'favorites');

    await addDoc(favoritesRef, {
      userId,
      movieId,
      createdAt: serverTimestamp()
    });
  }

  async removeFavorite(userId: string, movieId: string): Promise<void> {

    const favoritesRef = collection(this.firebase.db, 'favorites');

    const q = query(
      favoritesRef,
      where('userId', '==', userId),
      where('movieId', '==', movieId)
    );

    const snapshot = await getDocs(q);

    for (const favorite of snapshot.docs) {
      await deleteDoc(doc(this.firebase.db, 'favorites', favorite.id));
    }
  }
}
