import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

import {
  IonButtons,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonText,
  ToastController,
} from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import { UserService, UserProfile } from '../../services/user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonText,
    RouterLink,
    IonButtons,
  ],
})
export class ProfilePage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  profile: UserProfile | null = null;
  errorMessage = '';
  isLoading = true;

  async ngOnInit(): Promise<void> {
    console.log('PROFILE STARTED');

    try {
      const currentUser = await this.authService.waitForAuth();

      console.log('CURRENT USER:', currentUser);

      if (!currentUser) {
        await this.router.navigate(['/login']);
        return;
      }

      this.profile = await this.userService.getUserProfile(currentUser.uid);

      console.log('PROFILE ASSIGNED:', this.profile);

      if (!this.profile) {
        this.errorMessage = 'Profil introuvable dans Firestore.';
      }

      this.cdr.detectChanges();
    } catch (error) {
      console.error('PROFILE ERROR:', error);
      this.errorMessage = 'Impossible de charger votre profil.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();

      console.log('LOADING FINISHED:', this.isLoading);
    }
  }

  async changePhoto(): Promise<void> {
    try {
      const currentUser = await this.authService.waitForAuth();

      if (!currentUser) {
        await this.router.navigate(['/login']);
        return;
      }

      const photo = await Camera.getPhoto({
        quality: 40,
        width: 400,
        height: 400,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
      });

      if (!photo.dataUrl) {
        return;
      }

      // Limit photo size to protect the Firestore document limit.
      if (photo.dataUrl.length > 500000) {
        await this.showToast(
          'Photo trop volumineuse. Choisissez une image plus petite.',
          'warning',
        );
        return;
      }

      await this.userService.updateUserPhoto(currentUser.uid, photo.dataUrl);

      if (this.profile) {
        this.profile.photoBase64 = photo.dataUrl;
      }

      await this.showToast('Photo de profil mise à jour !', 'success');
    } catch (error) {
      console.error('PHOTO ERROR:', error);

      await this.showToast('Impossible de modifier la photo.', 'danger');
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      await this.showToast('Veuillez choisir une image.', 'warning');
      return;
    }

    if (file.size > 300 * 1024) {
      await this.showToast('Image trop volumineuse. Maximum 300 Ko.', 'warning');
      input.value = '';
      return;
    }

    try {
      const reader = new FileReader();

      reader.onload = async () => {
        try {
          const photoBase64 = reader.result as string;
          const user = await this.authService.waitForAuth();

          if (!user) return;

          await this.userService.updateUserPhoto(user.uid, photoBase64);

          if (this.profile) {
            this.profile.photoBase64 = photoBase64;
          }

          this.cdr.detectChanges();

          await this.showToast('Photo mise à jour !', 'success');
        } catch (error) {
          console.error('PHOTO ERROR:', error);
          await this.showToast('Erreur lors de la sauvegarde.', 'danger');
        }
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      await this.showToast('Impossible de lire cette image.', 'danger');
    }
  }

  async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color: color,
    });

    await toast.present();
  }
}
