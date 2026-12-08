import { AppNavComponent } from '../../shared/app-nav.component';

import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonSpinner,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  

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
    AppNavComponent,
    IonSpinner,
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    RouterLink,
  ]
})
export class FavoritesPage implements OnInit {

  // Njibou les services elli bech nest7a9ouhom lel favoris wel aflam
  private authService = inject(AuthService);
  private favoriteService = inject(FavoriteService);
  private movieService = inject(MovieService);
  private cdr = inject(ChangeDetectorRef);

  // Liste mta3 l'aflam l'favoris mta3 l'utilisateur
  movies: Movie[] = [];
  userId = '';
  // Flag bech nbaynou spinner wa9t l'chargement
  isLoading = true;
  // Message d'erreur kan saret mochkla
  errorMessage = '';

  // Tétlansa awel ma t7el el page
  async ngOnInit(): Promise<void> {
    await this.loadFavorites();
  }

  // Nchargiw les films favoris mta3 l'utilisateur connecté
  async loadFavorites(): Promise<void> {

    this.isLoading = true;
    this.errorMessage = '';

    try {
      // Nestannaw l'authentification bech na3rfou chkoun connecté
      const user = await this.authService.waitForAuth();

      // Kan ma famma 7ad connecté nbaynou message w nkhroujou
      if (!user) {
        this.errorMessage = 'Please log in to see your favorites.';
        return;
      }

      this.userId = user.uid;

      // Njibou les IDs mta3 l'aflam l'favoris mta3 l'user
      const favoriteIds =
        await this.favoriteService.getFavorites(user.uid);

      // Njibou kol l'aflam bech nfiltrawhom
      const allMovies = await this.movieService.getMovies();

      // Nkhalliw ken l'aflam elli l'ID mte3hom mawjoud fel favoris
      this.movies = allMovies.filter(movie =>
        favoriteIds.includes(movie.id)
      );

    } catch (error) {
      console.error('LOAD FAVORITES ERROR:', error);
      this.errorMessage = 'Impossible de charger vos favoris.';
    } finally {
      // Nsakrou l'chargement w na3mlou refresh lel vue
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // Nna7iw film mel liste des favoris
  async removeFavorite(movieId: string): Promise<void> {

    try {
      // Nfas5ouh mel service mta3 l'favoris
      await this.favoriteService.removeFavorite(
        this.userId,
        movieId
      );

      // Nna7iwh zeda mel tableau local bech yetna7a direct mel écran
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