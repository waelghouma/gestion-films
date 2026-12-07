import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonButtons,
  IonText,
  ToastController,
} from '@ionic/angular';

import { MovieService } from '../../services/movie.service';
import { FavoriteService } from '../../services/favorite.service';
import { AuthService } from '../../services/auth.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonButtons,
    IonText,
  ],
})
export class MoviesPage implements OnInit {
  private movieService = inject(MovieService);
  private favoriteService = inject(FavoriteService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private toastController = inject(ToastController);

  movies: Movie[] = [];
  favoriteIds: string[] = [];
  currentUserId = '';

  isLoading = true;
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    await this.loadMovies();
  }

  async loadMovies(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const user = await this.authService.waitForAuth();

      if (!user) {
        this.errorMessage = 'Please log in to see movies.';
        return;
      }

      this.currentUserId = user.uid;

      this.movies = await this.movieService.getMovies();

      this.favoriteIds = await this.favoriteService.getFavorites(user.uid);
    } catch (error) {
      console.error('LOAD MOVIES ERROR:', error);
      this.errorMessage = 'Impossible de charger les films.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  isFavorite(movieId: string): boolean {
    return this.favoriteIds.includes(movieId);
  }

  async toggleFavorite(movieId: string): Promise<void> {
    try {
      if (this.isFavorite(movieId)) {
        await this.favoriteService.removeFavorite(this.currentUserId, movieId);

        this.favoriteIds = this.favoriteIds.filter((id) => id !== movieId);

        await this.showToast('Film retiré des favoris.', 'medium');
      } else {
        await this.favoriteService.addFavorite(this.currentUserId, movieId);

        this.favoriteIds = [...this.favoriteIds, movieId];

        await this.showToast('Film ajouté aux favoris ! ❤️', 'success');
      }

      this.cdr.detectChanges();
    } catch (error) {
      console.error('FAVORITE ERROR:', error);
      await this.showToast('Erreur lors de la mise à jour.', 'danger');
    }
  }

  async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      color,
    });

    await toast.present();
  }
}
