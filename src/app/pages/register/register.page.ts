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
  private readonly authService = inject(AuthService);
  private toastController = inject(ToastController);
  private readonly router = inject(Router);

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
      await this.showToast('Bienvenue sur MovieMatch ! 🎬', 'success');
      await this.router.navigate(['/profile']);
    } catch (error: any) {
        console.error('FIREBASE ERROR:', error);
        console.error('ERROR CODE:', error.code);
        console.error('ERROR MESSAGE:', error.message);

        this.errorMessage = `${error.code || 'unknown'}: ${error.message || 'Unknown error'}`;

        await this.showToast(this.errorMessage, 'danger');
} finally {
      this.isLoading = false;
    }
  }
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
