
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons } from '@ionic/angular';


import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonText,
  

} from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonText,
    RouterLink,
    IonButtons
  ]
})
export class FavoritesPage implements OnInit {

  private authService = inject(AuthService);
  private favoriteService = inject(FavoriteService);
  private movieService = inject(MovieService);
  private cdr = inject(ChangeDetectorRef);

  movies: Movie[] = [];
  userId = '';
  isLoading = true;
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    await this.loadFavorites();
  }

  async loadFavorites(): Promise<void> {

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const user = await this.authService.waitForAuth();

      if (!user) {
        this.errorMessage = 'Please log in to see your favorites.';
        return;
      }

      this.userId = user.uid;

      const favoriteIds =
        await this.favoriteService.getFavorites(user.uid);

      const allMovies = await this.movieService.getMovies();

      this.movies = allMovies.filter(movie =>
        favoriteIds.includes(movie.id)
      );

    } catch (error) {
      console.error('LOAD FAVORITES ERROR:', error);
      this.errorMessage = 'Impossible de charger vos favoris.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async removeFavorite(movieId: string): Promise<void> {

    try {
      await this.favoriteService.removeFavorite(
        this.userId,
        movieId
      );

      this.movies = this.movies.filter(
        movie => movie.id !== movieId
      );

      this.cdr.detectChanges();

    } catch (error) {
      console.error('REMOVE FAVORITE ERROR:', error);
      this.errorMessage = 'Impossible de retirer ce film.';
    }
  }
}
