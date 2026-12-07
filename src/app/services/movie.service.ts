
import { Injectable, inject } from '@angular/core';
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';

import { Movie } from '../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class MovieService {

  private firebase = inject(FirebaseService);

  async getMovies(): Promise<Movie[]> {
    const moviesRef = collection(this.firebase.db, 'movies');
    const q = query(moviesRef, orderBy('title'));

    const snapshot = await getDocs(q);

    return snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    } as Movie));
  }

  async addMovie(movie: Omit<Movie, 'id'>): Promise<void> {
    const moviesRef = collection(this.firebase.db, 'movies');

    await addDoc(moviesRef, {
      ...movie,
      createdAt: serverTimestamp()
    });
  }
}
