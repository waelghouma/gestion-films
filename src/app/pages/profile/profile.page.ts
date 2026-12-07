/* eslint-disable @typescript-eslint/consistent-type-imports */

import { CommonModule } from '@angular/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonText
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
    IonText
  ]
})
export class ProfilePage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  profile: UserProfile | null = null;
  errorMessage = '';
  isLoading = true;

  async ngOnInit(): Promise<void> {
  console.log('PROFILE: started');

  try {
    console.log('Waiting for authentication...');
    const currentUser = await this.authService.waitForAuth();

    console.log('Authentication result:', currentUser);

    if (!currentUser) {
      await this.router.navigate(['/login']);
      return;
    }

    console.log('Loading Firestore document:', currentUser.uid);

    this.profile = await this.userService.getUserProfile(currentUser.uid);

    console.log('Firestore profile:', this.profile);

    if (!this.profile) {
      this.errorMessage = 'Profil introuvable dans Firestore.';
    }
  } catch (error) {
    console.error('PROFILE ERROR:', error);
    this.errorMessage = 'Impossible de charger votre profil.';
  } finally {
    this.isLoading = false;
    console.log('PROFILE: loading finished');
  }
}
  async logout(): Promise<void> {
    await this.authService.logout();
}
}
