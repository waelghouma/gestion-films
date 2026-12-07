
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText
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
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonText,
    RouterLink
  ]
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly firebase = inject(FirebaseService);
  private readonly toastController = inject(ToastController);
  private readonly router = inject(Router);

  email = '';
  password = '';

  errorMessage = '';
  isLoading = false;

  async login(): Promise<void> {
    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    try {
      this.isLoading = true;

      const user = await this.authService.login(
        this.email.trim(),
        this.password
      );

      // Retrieve the user's role from Firestore
      const userRef = doc(this.firebase.db, 'users', user.uid);
      const userSnapshot = await getDoc(userRef);

      if (!userSnapshot.exists()) {
        throw new Error('User profile not found.');
      }

      const userData = userSnapshot.data();

      await this.showToast('Bienvenue sur MovieMatch ! 🎬', 'success');

      // Redirect according to the user's role
      if (userData['role'] === 'admin') {
        await this.router.navigate(['/admin']);
      } else {
        await this.router.navigate(['/movies']);
      }

    } catch (error: any) {
      console.error('LOGIN ERROR:', error);

      this.errorMessage =
        error.code === 'auth/invalid-credential'
          ? 'E-mail ou mot de passe incorrect.'
          : error.message?.includes('deactivated')
            ? error.message
            : 'Erreur de connexion. Veuillez réessayer.';

      await this.showToast(this.errorMessage, 'danger');

    } finally {
      this.isLoading = false;
    }
  }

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
