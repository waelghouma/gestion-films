import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastController,
  IonContent,
  IonInput,
  IonButton,
 } from '@ionic/angular';


import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    FormsModule,
    IonContent,
    IonInput,
    IonButton,
  ]
})
export class RegisterPage {
  // Njibou les services w les outils elli bech nest7a9ouhom fel inscription
  private readonly authService = inject(AuthService);
  private toastController = inject(ToastController);
  private readonly router = inject(Router);

  // Les champs mta3 formulaire inscription
  firstName = '';
  lastName = '';
  age: number | null = null;
  email = '';
  password = '';

  // Messages d'erreur w succès, w flag mta3 l'chargement
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  // Fonction tétlansa ki l'user y7eb ya3mel compte jdid
  async register(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    // Nthabtou mel données: champs mouch ferghin, 3mor >= 13, w mot de passe >= 6 caractères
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

      // Nsajlou l'compte jdid via AuthService
      await this.authService.register(
        this.firstName,
        this.lastName,
        this.age,
        this.email,
        this.password
      );

      this.successMessage = 'Compte créé avec succès !';
      await this.showToast('Bienvenue sur MovieMatch ! 🎬', 'success');

      // Nhezzou l'utilisateur direct lel page du profil
      await this.router.navigate(['/profile']);
    } catch (error: any) {
      // Naffichiw détails mta3 l'erreur fel console bech n3rfou chsar
      console.error('FIREBASE ERROR:', error);
      console.error('ERROR CODE:', error.code);
      console.error('ERROR MESSAGE:', error.message);

      this.errorMessage = `${error.code || 'unknown'}: ${error.message || 'Unknown error'}`;

      await this.showToast(this.errorMessage, 'danger');
    } finally {
      // Nsakrou l'état mta3 l'chargement fel e5er
      this.isLoading = false;
    }
  }

  // Fonction mouchtarka bech ntall3ou message toast fel fou9
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color: color
    });

    await toast.present();
  }
}