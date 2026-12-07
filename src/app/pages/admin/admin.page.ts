
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';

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
  IonSpinner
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
    IonSpinner
  ]
})
export class AdminPage implements OnInit {

  private movieService = inject(MovieService);
  private adminUserService = inject(AdminUserService);
  private authService = inject(AuthService);
  private toastController = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  // Movie form
  title = '';
  description = '';
  genre = '';
  releaseYear: number | null = null;
  actors = '';

  posterBase64 = '';
  posterPreview = '';

  isLoading = false;

  // User management
  users: AdminUser[] = [];
  currentUserId = '';
  isLoadingUsers = false;

  
async ngOnInit(): Promise<void> {
  const user = await this.authService.waitForAuth();

  if (!user) {
    console.log('No user is logged in.');
    return;
  }

  console.log('CURRENT USER UID:', user.uid);
  console.log('CURRENT USER EMAIL:', user.email);

  this.currentUserId = user.uid;

  await this.loadUsers();
}

  // =========================
  // USER MANAGEMENT
  // =========================

  
async loadUsers(): Promise<void> {
  console.log('Starting users loading...');

  this.isLoadingUsers = true;

  try {
    const result = await this.adminUserService.getAllUsers();

    console.log('Users received:', result);

    this.users = result;

  } catch (error) {
    console.error('LOAD USERS ERROR:', error);

    await this.showToast(
      'Impossible de charger les utilisateurs.',
      'danger'
    );

  } finally {
    this.isLoadingUsers = false;
    this.cdr.detectChanges();
    console.log('Users loading finished.');
  }
}


  
async toggleUserStatus(user: AdminUser): Promise<void> {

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

    user.isActive = newStatus;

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
  // MOVIE POSTER
  // =========================

  async onPosterSelected(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    await this.showToast('Veuillez choisir une image.', 'warning');
    input.value = '';
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    await this.showToast(
      'Image trop volumineuse (10 Mo maximum).',
      'warning'
    );
    input.value = '';
    return;
  }

  try {
    const compressedImage = await this.compressImage(file);

    if (compressedImage.length > 350000) {
      await this.showToast(
        'Image trop volumineuse après compression. Choisissez une autre image.',
        'warning'
      );
      input.value = '';
      return;
    }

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

  private async compressImage(file: File): Promise<string> {

    const originalDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('File reading failed'));

      reader.readAsDataURL(file);
    });

    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image loading failed'));

      img.src = originalDataUrl;
    });

    const maxDimension = 600;

    const scale = Math.min(
      1,
      maxDimension / Math.max(image.width, image.height)
    );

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

    for (let quality = 0.75; quality >= 0.35; quality -= 0.1) {

      const result = canvas.toDataURL('image/jpeg', quality);

      if (result.length <= 350000) {
        return result;
      }
    }

    throw new Error('Image could not be compressed enough');
  }

  // =========================
  // ADD MOVIE
  // =========================

  async addMovie(): Promise<void> {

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
  // TOAST
  // =========================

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
