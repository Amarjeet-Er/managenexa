import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './auth/services/auth.service';
import { FooterComponent } from './sections/footer/footer.component';
import { HeaderComponent } from './sections/header/header.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, ToastContainerComponent],
  template: `
    @if (!authService.isAuthenticated()) {
      <app-header />
    }
    <main [class.mn-page-main]="!authService.isAuthenticated()" [class.mn-software-main]="authService.isAuthenticated()">
      <router-outlet />
    </main>
    @if (!authService.isAuthenticated()) {
      <app-footer />
    }
    <app-toast-container />
  `,
})
export class AppComponent {
  constructor(readonly authService: AuthService) {}
}
