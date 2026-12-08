import { AppNavComponent } from '../../shared/app-nav.component';

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSpinner
} from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import {
  MatchingService,
  MatchResult
} from '../../services/matching.service';

@Component({
  selector: 'app-matches',
  templateUrl: './matches.page.html',
  styleUrls: ['./matches.page.scss'],
  standalone: true,
  imports: [
    AppNavComponent,
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner
  ]
})
export class MatchesPage implements OnInit {
  // Njibou les services w outils elli bech nest7a9ouhom lel matches
  private authService = inject(AuthService);
  private matchingService = inject(MatchingService);
  private cdr = inject(ChangeDetectorRef);

  // Liste mta3 les matches elli tel9aw
  matches: MatchResult[] = [];
  // Flag bech nbaynou spinner wa9t l'chargement
  isLoading = true;
  // Message d'erreur kan saret mochkla
  errorMessage = '';

  // Tétlansa awel ma t7el el page
  async ngOnInit(): Promise<void> {
    await this.loadMatches();
  }

  // Nchargiw les matches mta3 l'utilisateur connecté
  async loadMatches(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      // Nestannaw l'authentification bech na3rfou chkoun connecté
      const user = await this.authService.waitForAuth();

      // Kan ma famma 7ad connecté nbaynou message w nkhroujou
      if (!user) {
        this.errorMessage = 'Please log in first.';
        return;
      }

      // Njibou les matches mta3 l'utilisateur via MatchingService
      this.matches = await this.matchingService.getMatches(user.uid);

    } catch (error) {
      console.error('MATCHING ERROR:', error);
      this.errorMessage = 'Unable to load matches. Please try again.';
    } finally {
      // Nsakrou l'spinner w na3mlou refresh lel vue
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }
}