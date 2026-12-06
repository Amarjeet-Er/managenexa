import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './auth/services/auth.service';
import { SeoService } from './core/seo.service';
import { FooterComponent } from './sections/footer/footer.component';
import { HeaderComponent } from './sections/header/header.component';
import { ActionLoaderComponent } from './shared/components/action-loader.component';
import { EnquiryBotComponent } from './shared/components/enquiry-bot.component';
import { OrgProfileCompletionModalComponent } from './shared/components/org-profile-completion-modal.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, ToastContainerComponent, OrgProfileCompletionModalComponent, ActionLoaderComponent, EnquiryBotComponent],
  template: `
    @if (!authService.isAuthenticated()) {
      <app-header />
    }
    <main [class.mn-page-main]="!authService.isAuthenticated()" [class.mn-software-main]="authService.isAuthenticated()">
      <router-outlet />
    </main>
    @if (!authService.isAuthenticated()) {
      <app-footer />
      <app-enquiry-bot />
    }
    <app-toast-container />
    <app-action-loader />
    @if (authService.isAuthenticated()) {
      <app-org-profile-completion-modal />
    }
  `,
})
export class AppComponent implements OnInit {
  constructor(
    readonly authService: AuthService,
    private readonly seoService: SeoService,
  ) {}

  ngOnInit(): void {
    this.seoService.init();
  }
}
