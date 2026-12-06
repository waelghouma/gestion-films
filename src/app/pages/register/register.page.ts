import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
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

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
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
    IonText
  ]
})
export class RegisterPage {
  private readonly authService = inject(AuthService);

  firstName = '';
  lastName = '';
  age: number | null = null;
  email = '';
  password = '';

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  async register(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.firstName.trim() ||
      !this.lastName.trim() ||
      this.age === null ||
      this.age < 13 ||
      !this.email.trim() ||
      this.password.length < 6
    ) {
      this.errorMessage =
        'Vérifiez les champs. Âge minimum : 13 ans. Mot de passe : 6 caractères minimum.';
      return;
    }

    try {
      this.isLoading = true;

      await this.authService.register(
        this.firstName,
        this.lastName,
        this.age,
        this.email,
        this.password
      );

      this.successMessage = 'Compte créé avec succès !';
    } catch (error: any) {
      this.errorMessage =
        error.code === 'auth/email-already-in-use'
          ? 'Cette adresse e-mail est déjà utilisée.'
          : error.code === 'auth/invalid-email'
          ? 'Adresse e-mail invalide.'
          : 'Une erreur est survenue. Vérifiez Firebase et votre connexion.';

      console.error(error);
    } finally {
      this.isLoading = false;
    }
  }
}
