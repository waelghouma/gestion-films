import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonBadge,
  IonSpinner,
  IonButtons
} from '@ionic/angular';

import { ToastController } from '@ionic/angular';

import { MovieService } from '../../services/movie.service';
import {
  AdminUserService,
  AdminUser
} from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonBadge,
    IonSpinner,
    RouterLink,
    IonButtons
  ]
})
export class AdminPage implements OnInit {

  // Njibou les services elli bech nest7a9ouhom fel page
  private movieService = inject(MovieService);
  private adminUserService = inject(AdminUserService);
  private authService = inject(AuthService);
  private toastController = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  // Les champs mta3 formulaire ajout film
  title = '';
  description = '';
  genre = '';
  releaseYear: number | null = null;
  actors = '';

  // Base64 mta3 l'affiche w preview mte3ha
  posterBase64 = '';
  posterPreview = '';

  // Flag bech na3rfou wa9tech ysir l'ajout mta3 l'film
  isLoading = false;

  // Partie gestion des utilisateurs
  users: AdminUser[] = [];
  currentUserId = '';
  isLoadingUsers = false;

  // Tétlansa awel ma t7el el page
  async ngOnInit(): Promise<void> {
    // Nestannaw l'authentification bech tethabbat
    const user = await this.authService.waitForAuth();

    if (!user) {
      console.log('Ma famma 7ad connecté.');
      return;
    }

    console.log('CURRENT USER UID:', user.uid);
    console.log('CURRENT USER EMAIL:', user.email);

    this.currentUserId = user.uid;

    // Nchargiw liste des utilisateurs
    await this.loadUsers();
  }

  // =========================
  // GESTION DES UTILISATEURS
  // =========================

  // Njibou kol les utilisateurs mel service
  async loadUsers(): Promise<void> {
    console.log('Bdiné nchargiw fel utilisateurs...');

    this.isLoadingUsers = true;

    try {
      const result = await this.adminUserService.getAllUsers();

      console.log('Les utilisateurs elli wslou:', result);

      this.users = result;

    } catch (error) {
      console.error('LOAD USERS ERROR:', error);

      await this.showToast(
        'Impossible de charger les utilisateurs.',
        'danger'
      );

    } finally {
      // Nsakrou l'spinner w na3mlou refresh lel vue
      this.isLoadingUsers = false;
      this.cdr.detectChanges();
      console.log('Kammalna chargemenet l\'utilisateurs.');
    }
  }

  // Nbadlou statut mta3 compte utilisateur (actif / désactivé)
  async toggleUserStatus(user: AdminUser): Promise<void> {
    // Ma ynajjamch l'admin ydésactivi compte mte3ou howa bidou
    if (user.uid === this.currentUserId) {
      await this.showToast(
        'You cannot deactivate your own account.',
        'warning'
      );
      return;
    }

    const newStatus = !user.isActive;

    try {
      await this.adminUserService.updateUserStatus(
        user.uid,
        newStatus
      );

      // Nbadlou l'état fel UI fi sa3etha dakhel ngZone
      this.ngZone.run(() => {
        user.isActive = newStatus;
        this.cdr.detectChanges();
      });

      await this.showToast(
        newStatus
          ? 'User account activated successfully.'
          : 'User account deactivated successfully.',
        'success'
      );

    } catch (error: unknown) {
      console.error('USER STATUS ERROR:', error);

      const message = error instanceof Error
        ? error.message
        : 'An unexpected error occurred.';

      await this.showToast(
        'Unable to update user status: ' + message,
        'danger'
      );
    }
  }

  // =========================
  // AFFICHE DU FILM (POSTER)
  // =========================

  // Tétlansa ki l'user yekhtar taswira lel affiche
  async onPosterSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    // Kan ma fama 7atta fichier mkhtar, nkhroujou
    if (!file) return;

    // Nthabtou elli l'fichier howa taswira
    if (!file.type.startsWith('image/')) {
      await this.showToast('Veuillez choisir une image.', 'warning');
      input.value = '';
      return;
    }

    // Nthabtou elli taille mta3ha fatetch 10 Mo
    if (file.size > 10 * 1024 * 1024) {
      await this.showToast(
        'Image trop volumineuse (10 Mo maximum).',
        'warning'
      );
      input.value = '';
      return;
    }

    try {
      // Ncompriw l'image bech ma tkounch th9ila
      const compressedImage = await this.compressImage(file);

      // Nthabtou elli taille ba3d compression ma fatetch 350000 caractères
      if (compressedImage.length > 350000) {
        await this.showToast(
          'Image trop volumineuse après compression. Choisissez une autre image.',
          'warning'
        );
        input.value = '';
        return;
      }

      // Nkhazzinou l'image w nbadlou l'affichage
      this.ngZone.run(() => {
        this.posterBase64 = compressedImage;
        this.posterPreview = compressedImage;
        this.cdr.detectChanges();
      });

      await this.showToast('Affiche sélectionnée !', 'success');

    } catch (error) {
      console.error('POSTER ERROR:', error);

      await this.showToast(
        'Impossible de traiter cette image.',
        'danger'
      );
    }
  }

  // Fonction privée tcompri l'image w t7awwelha l'base64 JPEG
  private async compressImage(file: File): Promise<string> {

    // Na9raw l'fichier kima Data URL
    const originalDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('File reading failed'));

      reader.readAsDataURL(file);
    });

    // Nchargiw l'image fel objet HTMLImageElement bech na3rfou dimensions mte3ha
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image loading failed'));

      img.src = originalDataUrl;
    });

    const maxDimension = 600;

    // Na7sbou ratio bech ma tetdéformach l'image
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.width, image.height)
    );

    // Nasta3mlou canvas bech nbadlou l'dimensions w ncompriw
    const canvas = document.createElement('canvas');

    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas unavailable');
    }

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Njarbou qualité men 0.75 lel 0.35 7atta twalli taille mta3ha ma9boula
    for (let quality = 0.75; quality >= 0.35; quality -= 0.1) {

      const result = canvas.toDataURL('image/jpeg', quality);

      if (result.length <= 350000) {
        return result;
      }
    }

    throw new Error('Image could not be compressed enough');
  }

  // =========================
  // AJOUTER UN FILM
  // =========================

  // Nthabtou mel données w nzidou l'film fel base
  async addMovie(): Promise<void> {

    // Nthabtou elli kol les champs ma3mrines w l'affiche mawjouda
    if (
      !this.title.trim() ||
      !this.description.trim() ||
      !this.genre ||
      this.releaseYear === null ||
      !this.actors.trim() ||
      !this.posterBase64
    ) {
      await this.showToast(
        'Veuillez remplir tous les champs et choisir une affiche.',
        'warning'
      );
      return;
    }

    // Nthabtou elli l'année mta3 l'film ma9boula
    if (
      !Number.isInteger(this.releaseYear) ||
      this.releaseYear < 1888 ||
      this.releaseYear > new Date().getFullYear() + 5
    ) {
      await this.showToast('Année de sortie invalide.', 'warning');
      return;
    }

    try {
      this.isLoading = true;

      // Nab3thou l'film lel MovieService bech yetzadd
      await this.movieService.addMovie({
        title: this.title.trim(),
        description: this.description.trim(),
        genre: this.genre,
        releaseYear: this.releaseYear,
        actors: this.actors
          .split(',')
          .map(actor => actor.trim())
          .filter(actor => actor.length > 0),
        posterBase64: this.posterBase64
      });

      await this.showToast(
        'Film ajouté avec succès ! 🎬',
        'success'
      );

      // Nfarrghou l'formulaire ba3d ma ytzadd l'film
      this.resetForm();

    } catch (error) {
      console.error('ADD MOVIE ERROR:', error);

      await this.showToast(
        'Impossible d’ajouter le film. Vérifiez Firebase.',
        'danger'
      );

    } finally {
      this.isLoading = false;
    }
  }

  // Nfarrghou les champs mta3 l'formulaire w l'input mta3 l'affiche
  resetForm(): void {
    this.title = '';
    this.description = '';
    this.genre = '';
    this.releaseYear = null;
    this.actors = '';

    this.posterBase64 = '';
    this.posterPreview = '';

    const posterInput = document.getElementById(
      'posterInput'
    ) as HTMLInputElement | null;

    if (posterInput) {
      posterInput.value = '';
    }

    this.cdr.detectChanges();
  }

  // =========================
  // TOAST (NOTIFICATION)
  // =========================

  // Fonction mouchtarka bech ntall3ou message toast fel fou9
  async showToast(message: string, color: string): Promise<void> {

    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'top',
      color
    });

    await toast.present();
  }
}