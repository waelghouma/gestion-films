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
  private authService = inject(AuthService);
  private matchingService = inject(MatchingService);
  private cdr = inject(ChangeDetectorRef);

  matches: MatchResult[] = [];
  isLoading = true;
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    await this.loadMatches();
  }

  async loadMatches(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const user = await this.authService.waitForAuth();

      if (!user) {
        this.errorMessage = 'Please log in first.';
        return;
      }

      this.matches = await this.matchingService.getMatches(user.uid);

    } catch (error) {
      console.error('MATCHING ERROR:', error);
      this.errorMessage = 'Unable to load matches. Please try again.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }
}
