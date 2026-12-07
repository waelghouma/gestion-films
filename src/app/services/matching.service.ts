
import { Injectable, inject } from '@angular/core';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

import { FirebaseService } from './firebase.service';
import { Movie } from '../models/movie.model';

interface MatchProfile {
  displayName: string;
  favoriteMovieIds: string[];
}

export interface MatchResult {
  userId: string;
  displayName: string;
  score: number;
  sharedMovies: number;
  sharedGenres: number;
  sharedActors: number;
  yearSimilarity: number;
}

@Injectable({
  providedIn: 'root'
})
export class MatchingService {
  private firebase = inject(FirebaseService);

  // Create or update the current user's matching profile
  async updateMyMatchProfile(userId: string): Promise<void> {
    const userRef = doc(this.firebase.db, 'users', userId);
    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      throw new Error('User profile not found.');
    }

    const userData = userSnapshot.data();

    if (userData['isActive'] !== true) {
      throw new Error('This account is inactive.');
    }

    // Get the user's favorites
    const favoritesRef = collection(this.firebase.db, 'favorites');
    const favoritesQuery = query(
      favoritesRef,
      where('userId', '==', userId)
    );

    const favoritesSnapshot = await getDocs(favoritesQuery);

    const favoriteMovieIds = favoritesSnapshot.docs.map(
      favorite => favorite.data()['movieId'] as string
    );

    const displayName =
      `${userData['firstName'] || ''} ${userData['lastName'] || ''}`.trim()
      || 'MovieMatch User';

    // Save only information needed for matching
    await setDoc(
      doc(this.firebase.db, 'matchProfiles', userId),
      {
        displayName,
        favoriteMovieIds,
        updatedAt: serverTimestamp()
      }
    );
  }

  // Calculate matches for the current user
  async getMatches(userId: string): Promise<MatchResult[]> {
    // Make sure our own matching profile is up to date
    await this.updateMyMatchProfile(userId);

    // Load matching profiles
    const profilesSnapshot = await getDocs(
      collection(this.firebase.db, 'matchProfiles')
    );

    // Load movies
    const moviesSnapshot = await getDocs(
      collection(this.firebase.db, 'movies')
    );

    const movies: Movie[] = moviesSnapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    } as Movie));

    const movieMap = new Map(
      movies.map(movie => [movie.id, movie])
    );

    // Find current user's matching profile
    const myProfileDoc = profilesSnapshot.docs.find(
      profile => profile.id === userId
    );

    if (!myProfileDoc) {
      return [];
    }

    const myProfile = myProfileDoc.data() as MatchProfile;

    const results: MatchResult[] = [];

    for (const profileDoc of profilesSnapshot.docs) {
      // Do not match the user with themselves
      if (profileDoc.id === userId) {
        continue;
      }

      const otherProfile = profileDoc.data() as MatchProfile;

      const sharedMovies = this.calculateSimilarity(
        myProfile.favoriteMovieIds,
        otherProfile.favoriteMovieIds
      );

      const myGenres = this.getGenres(
        myProfile.favoriteMovieIds,
        movieMap
      );

      const otherGenres = this.getGenres(
        otherProfile.favoriteMovieIds,
        movieMap
      );

      const sharedGenres = this.calculateSimilarity(
        myGenres,
        otherGenres
      );

      const myActors = this.getActors(
        myProfile.favoriteMovieIds,
        movieMap
      );

      const otherActors = this.getActors(
        otherProfile.favoriteMovieIds,
        movieMap
      );

      const sharedActors = this.calculateSimilarity(
        myActors,
        otherActors
      );

      const yearSimilarity = this.calculateYearSimilarity(
        myProfile.favoriteMovieIds,
        otherProfile.favoriteMovieIds,
        movieMap
      );

      // Weighted compatibility score
      const score = Math.round(
        sharedMovies * 0.40 +
        sharedGenres * 0.30 +
        sharedActors * 0.20 +
        yearSimilarity * 0.10
      );

      // Only show matches above 75%
      if (score > 75) {
        results.push({
          userId: profileDoc.id,
          displayName: otherProfile.displayName,
          score,
          sharedMovies: Math.round(sharedMovies),
          sharedGenres: Math.round(sharedGenres),
          sharedActors: Math.round(sharedActors),
          yearSimilarity: Math.round(yearSimilarity)
        });
      }
    }

    return results.sort((a, b) => b.score - a.score);
  }

  // Compare two lists using Jaccard similarity
  private calculateSimilarity(
    listA: string[],
    listB: string[]
  ): number {
    const setA = new Set(
      listA.map(value => value.trim().toLowerCase())
    );

    const setB = new Set(
      listB.map(value => value.trim().toLowerCase())
    );

    if (setA.size === 0 || setB.size === 0) {
      return 0;
    }

    const intersection = [...setA].filter(
      value => setB.has(value)
    ).length;

    const union = new Set([...setA, ...setB]).size;

    return (intersection / union) * 100;
  }

  // Get genres from a user's favorite movies
  private getGenres(
    movieIds: string[],
    movieMap: Map<string, Movie>
  ): string[] {
    const genres: string[] = [];

    for (const movieId of movieIds) {
      const movie = movieMap.get(movieId);

      if (movie?.genre) {
        genres.push(
          ...movie.genre.split(',').map(genre => genre.trim())
        );
      }
    }

    return [...new Set(genres)];
  }

  // Get actors from a user's favorite movies
  private getActors(
    movieIds: string[],
    movieMap: Map<string, Movie>
  ): string[] {
    const actors: string[] = [];

    for (const movieId of movieIds) {
      const movie = movieMap.get(movieId);

      if (movie?.actors?.length) {
        actors.push(...movie.actors);
      }
    }

    return [...new Set(actors)];
  }

  // Compare the average release years of favorite movies
  private calculateYearSimilarity(
    movieIdsA: string[],
    movieIdsB: string[],
    movieMap: Map<string, Movie>
  ): number {
    const yearsA = movieIdsA
      .map(id => movieMap.get(id)?.releaseYear)
      .filter((year): year is number => typeof year === 'number' && year > 0);

    const yearsB = movieIdsB
      .map(id => movieMap.get(id)?.releaseYear)
      .filter((year): year is number => typeof year === 'number' && year > 0);

    if (yearsA.length === 0 || yearsB.length === 0) {
      return 0;
    }

    const averageA = yearsA.reduce((sum, year) => sum + year, 0) / yearsA.length;
    const averageB = yearsB.reduce((sum, year) => sum + year, 0) / yearsB.length;

    const difference = Math.abs(averageA - averageB);

    return Math.max(0, 100 - difference * 5);
  }
}
