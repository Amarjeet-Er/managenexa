import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../../auth/services/auth.service';

interface NavLink {
  label: string;
  route: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="mn-header" [class.is-scrolled]="isScrolled">
      <div class="mn-header-inner">
        <a class="mn-brand" routerLink="/home" (click)="closeMobileMenu()" aria-label="ManageZio Home">
          <span class="mn-logo-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="mnBrandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#0F1B4C" />
                  <stop offset="55%" stop-color="#2563EB" />
                  <stop offset="100%" stop-color="#06B6D4" />
                </linearGradient>
              </defs>
              <rect width="36" height="36" rx="10" fill="url(#mnBrandGrad)" />
              <path
                d="M6.5 25V11L12.5 19L18.5 11V25M21 11.5H29.5L21 24.5H29.5"
                stroke="#FFFFFF"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="mn-brand-name">Manage<span>Zio</span></span>
        </a>

        <nav class="mn-nav" aria-label="Primary navigation">
          @for (item of navLinks; track item.route) {
            <a
              class="mn-nav-link"
              [routerLink]="item.route"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="mn-header-right">
          <button
            type="button"
            class="mn-theme-toggle"
            (click)="toggleTheme()"
            [attr.aria-label]="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            [title]="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          >
            @if (isDark) {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            }
          </button>

          <div class="mn-actions">
            @if (authService.currentUser(); as user) {
              <a class="mn-login-btn" [routerLink]="user.dashboardRoute">Dashboard</a>
              <button type="button" class="mn-cta-btn" (click)="authService.logout()">Logout</button>
            } @else {
              <a class="mn-login-btn" routerLink="/login">Login</a>
              <a class="mn-cta-btn" routerLink="/signup">
                Get Started
                <svg class="mn-cta-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </a>
            }
          </div>

          <button
            type="button"
            class="mn-menu-toggle"
            (click)="toggleMobileMenu()"
            [attr.aria-expanded]="mobileMenuOpen"
            aria-controls="mn-mobile-drawer"
            aria-label="Open navigation menu"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div
      id="mn-mobile-drawer"
      class="mn-mobile-overlay"
      [class.is-open]="mobileMenuOpen"
      [attr.aria-hidden]="!mobileMenuOpen"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div class="mn-mobile-header">
        <a class="mn-brand" routerLink="/home" (click)="closeMobileMenu()" aria-label="ManageZio Home">
          <span class="mn-logo-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="mnBrandMobileGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#0F1B4C" />
                  <stop offset="55%" stop-color="#2563EB" />
                  <stop offset="100%" stop-color="#06B6D4" />
                </linearGradient>
              </defs>
              <rect width="36" height="36" rx="10" fill="url(#mnBrandMobileGrad)" />
              <path
                d="M6.5 25V11L12.5 19L18.5 11V25M21 11.5H29.5L21 24.5H29.5"
                stroke="#FFFFFF"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="mn-brand-name">Manage<span>Zio</span></span>
        </a>

        <div class="mn-mobile-header-actions">
          <button
            type="button"
            class="mn-theme-toggle"
            (click)="toggleTheme()"
            [attr.aria-label]="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          >
            @if (isDark) {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            }
          </button>
          <button type="button" class="mn-close-btn" (click)="closeMobileMenu()" aria-label="Close navigation menu">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <nav class="mn-mobile-nav" aria-label="Mobile links">
        @for (item of navLinks; track item.route; let i = $index) {
          <a
            class="mn-mobile-link"
            routerLinkActive="is-active"
            [routerLinkActiveOptions]="{ exact: true }"
            [style.transitionDelay]="mobileMenuOpen ? i * 35 + 'ms' : '0ms'"
            [routerLink]="item.route"
            (click)="closeMobileMenu()"
          >
            <span>{{ item.label }}</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        }
      </nav>

      <div class="mn-mobile-footer">
        @if (authService.currentUser(); as user) {
          <a class="mn-mobile-login" [routerLink]="user.dashboardRoute" (click)="closeMobileMenu()">Dashboard</a>
          <button type="button" class="mn-mobile-cta" (click)="authService.logout(); closeMobileMenu()">Logout</button>
        } @else {
          <a class="mn-mobile-login" routerLink="/login" (click)="closeMobileMenu()">Login</a>
          <a class="mn-mobile-cta" routerLink="/signup" (click)="closeMobileMenu()"> Get Started </a>
        }
      </div>
    </div>
  `,
})
export class HeaderComponent {
  isScrolled = false;
  mobileMenuOpen = false;
  isDark = false;

  constructor(readonly authService: AuthService) {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('mn-theme') : null;
    if (saved === 'dark' || (!saved && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      this.isDark = true;
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (saved === 'light') {
      this.isDark = false;
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    const mode = this.isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('mn-theme', mode);
    }
  }

  readonly navLinks: NavLink[] = [
    { label: 'Home', route: '/home' },
    { label: 'Solutions', route: '/solutions' },
    { label: 'Industries', route: '/industries' },
    { label: 'Features', route: '/features' },
    { label: 'Pricing', route: '/pricing' },
    { label: 'About Us', route: '/about' },
    { label: 'Contact', route: '/contact' },
  ];

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.isScrolled = window.scrollY > 12;
  }

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.mobileMenuOpen) {
      this.closeMobileMenu();
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    document.body.style.overflow = this.mobileMenuOpen ? 'hidden' : '';
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
    document.body.style.overflow = '';
  }
}
