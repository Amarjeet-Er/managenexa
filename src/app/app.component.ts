import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './auth/services/auth.service';
import { FooterComponent } from './sections/footer/footer.component';
import { HeaderComponent } from './sections/header/header.component';
import { ActionLoaderComponent } from './shared/components/action-loader.component';
import { OrgProfileCompletionModalComponent } from './shared/components/org-profile-completion-modal.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, ToastContainerComponent, OrgProfileCompletionModalComponent, ActionLoaderComponent],
  template: `
    @if (!authService.isAuthenticated()) {
      <app-header />
    }
    <main [class.mn-page-main]="!authService.isAuthenticated()" [class.mn-software-main]="authService.isAuthenticated()">
      <router-outlet />
    </main>
    @if (!authService.isAuthenticated()) {
      @defer (on idle) {
        <app-footer />
      }
    }
    <app-toast-container />
    <app-action-loader />
    @if (authService.isAuthenticated()) {
      @defer {
        <app-org-profile-completion-modal />
      }
    }
  `,
})
export class AppComponent {
  constructor(readonly authService: AuthService) {}
}
