import { AppNavComponent } from '../../shared/app-nav.component';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton
} from '@ionic/angular';

import { ToastController } from '@ionic/angular';

import { doc, getDoc } from 'firebase/firestore';

import { AuthService } from '../../services/auth.service';
import { UserService, UserProfile } from '../../services/user.service';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    AppNavComponent,
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton
  ],
})
export class ProfilePage implements OnInit {

  // Njibou les services w les outils elli bech nest7a9ouhom fel page du profil
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly firebase = inject(FirebaseService);

  // Données mta3 profil l'utilisateur w rôle mte3ou
  profile: UserProfile | null = null;

  currentUserRole = 'user';

  // Message d'erreur w flag mta3 l'chargement
  errorMessage = '';
  isLoading = true;

  // Tétlansa awel ma t7el el page
  async ngOnInit(): Promise<void> {
    console.log('PROFILE STARTED');

    try {
      // Nestannaw l'authentification bech na3rfou chkoun connecté
      const currentUser = await this.authService.waitForAuth();

      console.log('CURRENT USER:', currentUser);

      // Kan ma famma 7ad connecté nraj3ouh lel page login
      if (!currentUser) {
        await this.router.navigate(['/login']);
        return;
      }

      // Njibou rôle mta3 l'utilisateur men Firestore
      const userRef = doc(
        this.firebase.db,
        'users',
        currentUser.uid
      );

      const userSnapshot = await getDoc(userRef);

      // Kan l'profil mouch mawjoud fel base nbaynou message d'erreur
      if (!userSnapshot.exists()) {
        this.errorMessage = 'Profil introuvable dans Firestore.';
        return;
      }

      this.currentUserRole =
        userSnapshot.data()['role'] || 'user';

      // Nchargiw les infos mta3 profil l'utilisateur
      this.profile = await this.userService.getUserProfile(
        currentUser.uid
      );

      console.log('PROFILE ASSIGNED:', this.profile);

      if (!this.profile) {
        this.errorMessage = 'Profil introuvable dans Firestore.';
      }

      this.cdr.detectChanges();

    } catch (error) {
      console.error('PROFILE ERROR:', error);
      this.errorMessage = 'Impossible de charger votre profil.';

    } finally {
      // Nsakrou l'chargement w na3mlou refresh lel vue
      this.isLoading = false;
      this.cdr.detectChanges();

      console.log('LOADING FINISHED:', this.isLoading);
    }
  }

  // Nbadlou taswira mta3 l'profil via Camera / Galerie (Capacitor)
  async changePhoto(): Promise<void> {
    try {
      const currentUser = await this.authService.waitForAuth();

      if (!currentUser) {
        await this.router.navigate(['/login']);
        return;
      }

      // Naft7ou l'caméra walla l'galerie b paramètres mcompriyin
      const photo = await Camera.getPhoto({
        quality: 40,
        width: 400,
        height: 400,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
      });

      if (!photo.dataUrl) return;

      // Nthabtou elli taille mta3 taswira ma fatetch 500000 caractères
      if (photo.dataUrl.length > 500000) {
        await this.showToast(
          'Photo trop volumineuse. Choisissez une image plus petite.',
          'warning'
        );
        return;
      }

      // Nbadlou taswira fel base via UserService
      await this.userService.updateUserPhoto(
        currentUser.uid,
        photo.dataUrl
      );

      // N7addthou taswira fel objet profile local w nbadlou l'affichage
      if (this.profile) {
        this.profile.photoBase64 = photo.dataUrl;
      }

      this.cdr.detectChanges();

      await this.showToast(
        'Photo de profil mise à jour !',
        'success'
      );

    } catch (error) {
      console.error('PHOTO ERROR:', error);

      await this.showToast(
        'Impossible de modifier la photo.',
        'danger'
      );
    }
  }

  // Na3mlou déconnexion lel compte
  async logout(): Promise<void> {
    await this.authService.logout();
  }

  // Tétlansa ki l'user yekhtar taswira men input fichier (web / navigateur)
  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // Nthabtou elli l'fichier howa taswira
    if (!file.type.startsWith('image/')) {
      await this.showToast(
        'Veuillez choisir une image.',
        'warning'
      );
      input.value = '';
      return;
    }

    // Nthabtou elli taille mta3ha ma fatetch 300 Ko
    if (file.size > 300 * 1024) {
      await this.showToast(
        'Image trop volumineuse. Maximum 300 Ko.',
        'warning'
      );
      input.value = '';
      return;
    }

    try {
      const reader = new FileReader();

      // Wa9t ma ykammal FileReader ya9ra l'fichier, nsajlou taswira fel profil
      reader.onload = async () => {
        try {
          const photoBase64 = reader.result as string;

          const user = await this.authService.waitForAuth();

          if (!user) return;

          await this.userService.updateUserPhoto(
            user.uid,
            photoBase64
          );

          if (this.profile) {
            this.profile.photoBase64 = photoBase64;
          }

          this.cdr.detectChanges();

          await this.showToast(
            'Photo mise à jour !',
            'success'
          );

        } catch (error) {
          console.error('PHOTO ERROR:', error);

          await this.showToast(
            'Erreur lors de la sauvegarde.',
            'danger'
          );
        }
      };

      // Na9raw l'fichier kima Data URL (base64)
      reader.readAsDataURL(file);

    } catch (error) {
      console.error(error);

      await this.showToast(
        'Impossible de lire cette image.',
        'danger'
      );
    }
  }

  // Fonction mouchtarka bech ntall3ou message toast fel fou9
  async showToast(
    message: string,
    color: string
  ): Promise<void> {

    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'top',
      color
    });

    await toast.present();
  }
}