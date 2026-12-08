import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';

import {
  IonContent,
  IonInput,
  IonButton,
} from '@ionic/angular';

import { ToastController } from '@ionic/angular';

import { doc, getDoc } from 'firebase/firestore';

import { AuthService } from '../../services/auth.service';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonInput,
    IonButton,
    RouterLink
  ]
})
export class LoginPage {
  // Njibou les services w les outils elli bech nest7a9ouhom fel login
  private readonly authService = inject(AuthService);
  private readonly firebase = inject(FirebaseService);
  private readonly toastController = inject(ToastController);
  private readonly router = inject(Router);

  // Les champs mta3 formulaire connexion
  email = '';
  password = '';

  // Message d'erreur w flag mta3 chargement wa9t l'connexion
  errorMessage = '';
  isLoading = false;

  // Fonction tétlansa ki l'user yenzil 3la bouton connexion
  async login(): Promise<void> {
    this.errorMessage = '';

    // Nthabtou elli l'email wel mot de passe mouch ferghin
    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    try {
      this.isLoading = true;

      // Na3mlou connexion bel email wel mot de passe via AuthService
      const user = await this.authService.login(
        this.email.trim(),
        this.password
      );

      // Njibou rôle mta3 l'utilisateur men Firestore
      const userRef = doc(this.firebase.db, 'users', user.uid);
      const userSnapshot = await getDoc(userRef);

      // Kan l'profil mta3ou ma fammech fel base nramiw erreur
      if (!userSnapshot.exists()) {
        throw new Error('User profile not found.');
      }

      const userData = userSnapshot.data();

      await this.showToast('Bienvenue sur MovieMatch ! 🎬', 'success');

      // Nwajhou l'utilisateur 7asb rôle mte3ou (admin walla user 3adi)
      if (userData['role'] === 'admin') {
        await this.router.navigate(['/admin']);
      } else {
        await this.router.navigate(['/movies']);
      }

    } catch (error: any) {
      console.error('LOGIN ERROR:', error);

      // N7adrou message d'erreur wadha7 7asb naw3 l'erreur
      this.errorMessage =
        error.code === 'auth/invalid-credential'
          ? 'E-mail ou mot de passe incorrect.'
          : error.message?.includes('deactivated')
            ? error.message
            : 'Erreur de connexion. Veuillez réessayer.';

      await this.showToast(this.errorMessage, 'danger');

    } finally {
      // Nsakrou l'état mta3 l'chargement fel e5er
      this.isLoading = false;
    }
  }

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