import { AppNavComponent } from '../../shared/app-nav.component';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import {
  IonHeader,
  IonSpinner,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton
} from '@ionic/angular';

import { ToastController } from '@ionic/angular';

import { doc, getDoc } from 'firebase/firestore';

import { MovieService } from '../../services/movie.service';
import { FavoriteService } from '../../services/favorite.service';
import { AuthService } from '../../services/auth.service';
import { FirebaseService } from '../../services/firebase.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  standalone: true,
  imports: [
    AppNavComponent,
    CommonModule,
    IonHeader,
    IonSpinner,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton
  ],
})
export class MoviesPage implements OnInit {

  // Njibou les services w les outils elli bech nest7a9ouhom fel page des films
  private movieService = inject(MovieService);
  private favoriteService = inject(FavoriteService);
  private authService = inject(AuthService);
  private firebase = inject(FirebaseService);
  private cdr = inject(ChangeDetectorRef);
  private toastController = inject(ToastController);

  // Liste mta3 kol l'aflam w liste des IDs mta3 l'favoris
  movies: Movie[] = [];
  favoriteIds: string[] = [];

  // ID w rôle mta3 l'utilisateur connecté taw
  currentUserId = '';
  currentUserRole = 'user';

  // Flag mta3 l'chargement w message d'erreur kan saret mochkla
  isLoading = true;
  errorMessage = '';

  // Tétlansa awel ma t7el el page
  async ngOnInit(): Promise<void> {
    await this.loadMovies();
  }

  // Nchargiw l'aflam w les favoris 7asb rôle mta3 l'utilisateur
  async loadMovies(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      // Nestannaw l'authentification bech na3rfou chkoun connecté
      const user = await this.authService.waitForAuth();

      // Kan ma famma 7ad connecté nbaynou message w nkhroujou
      if (!user) {
        this.errorMessage = 'Please log in to see movies.';
        return;
      }

      this.currentUserId = user.uid;

      // Njibou profil w rôle mta3 l'utilisateur men Firestore
      const userRef = doc(this.firebase.db, 'users', user.uid);
      const userSnapshot = await getDoc(userRef);

      // Kan l'profil mouch mawjoud nbaynou message d'erreur
      if (!userSnapshot.exists()) {
        this.errorMessage = 'User profile not found.';
        return;
      }

      this.currentUserRole = userSnapshot.data()['role'] || 'user';

      // Nchargiw liste des films
      this.movies = await this.movieService.getMovies();

      // Ken l'utilisateurs 3adiyin ynajmou ychargiw les favoris, l'admin lé
      if (this.currentUserRole !== 'admin') {
        this.favoriteIds = await this.favoriteService.getFavorites(user.uid);
      } else {
        this.favoriteIds = [];
      }

    } catch (error) {
      console.error('LOAD MOVIES ERROR:', error);
      this.errorMessage = 'Impossible de charger les films.';
    } finally {
      // Nsakrou l'spinner w na3mlou refresh lel vue
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // Nthabtou ken l'film mawjoud fel favoris walla lé
  isFavorite(movieId: string): boolean {
    return this.favoriteIds.includes(movieId);
  }

  // Nzidou walla nna7iw film mel favoris wa9t l'user yenzil
  async toggleFavorite(movieId: string): Promise<void> {

    // Nman3ou l'admin bech yzid aflam lel favoris
    if (this.currentUserRole === 'admin') {
      return;
    }

    try {
      if (this.isFavorite(movieId)) {
        // Kan howa déja favori, nfass5ouh mel service w mel liste locale
        await this.favoriteService.removeFavorite(
          this.currentUserId,
          movieId
        );

        this.favoriteIds = this.favoriteIds.filter(
          id => id !== movieId
        );

        await this.showToast(
          'Film retiré des favoris.',
          'medium'
        );

      } else {
        // Kan mouch favori, nzidouh fel service w fel liste locale
        await this.favoriteService.addFavorite(
          this.currentUserId,
          movieId
        );

        this.favoriteIds = [
          ...this.favoriteIds,
          movieId
        ];

        await this.showToast(
          'Film ajouté aux favoris ! ❤️',
          'success'
        );
      }

      // Na3mlou refresh lel vue bech yban chanjement direct
      this.cdr.detectChanges();

    } catch (error) {
      console.error('FAVORITE ERROR:', error);

      await this.showToast(
        'Erreur lors de la mise à jour.',
        'danger'
      );
    }
  }

  // Fonction mouchtarka bech ntall3ou message toast fel fou9
  async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      color
    });

    await toast.present();
  }
}