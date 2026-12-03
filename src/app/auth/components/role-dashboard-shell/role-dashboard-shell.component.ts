import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthUser, OrgDashboardConfig } from '../../models/auth.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-role-dashboard-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (user; as u) {
      <div class="mn-app-shell">
        <!-- Mobile Sidebar Backdrop -->
        @if (mobileSidebarOpen) {
          <div class="mn-app-backdrop" (click)="mobileSidebarOpen = false" aria-hidden="true"></div>
        }

        <!-- Responsive Sidebar -->
        <aside class="mn-app-sidebar" [class.is-open]="mobileSidebarOpen" aria-label="Workspace sidebar">
          <div class="mn-app-sidebar-top">
            <div class="mn-app-brand">
              <span class="mn-app-logo" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="36" height="36" rx="10" fill="#2563EB" />
                  <path
                    d="M6.5 25V11L12.5 19L18.5 11V25M21 11.5H29.5L21 24.5H29.5"
                    stroke="#FFFFFF"
                    stroke-width="2.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <div>
                <div class="mn-app-brand-name">Manage<span>Zio</span></div>
                <div class="mn-app-brand-sub">{{ u.role === 'super-admin' ? 'Platform Control' : orgConfig.label }}</div>
              </div>
            </div>

            <!-- Organization Card in Sidebar -->
            <div class="mn-app-org-card">
              <span class="mn-app-org-badge" [style.background]="orgConfig.accentColor">
                {{ orgConfig.logoInitials }}
              </span>
              <div class="mn-app-org-info">
                <strong>{{ u.role === 'super-admin' ? 'ManageZio HQ' : u.organizationName }}</strong>
                <span>{{ u.role === 'super-admin' ? 'Global Administration' : u.branchName }}</span>
              </div>
            </div>

            <!-- Dynamic Organization-Specific Sidebar Navigation -->
            <nav class="mn-app-nav" aria-label="Dynamic role navigation">
              @if (visibleSidebarLinks.length) {
                @for (link of visibleSidebarLinks; track link.route) {
                  <a
                    class="mn-app-nav-item"
                    [routerLink]="link.route"
                    routerLinkActive="is-active"
                    [routerLinkActiveOptions]="{ exact: true }"
                    (click)="mobileSidebarOpen = false"
                  >
                    <span class="mn-app-nav-dot" [style.background]="orgConfig.accentColor"></span>
                    <span>{{ link.label }}</span>
                  </a>
                }
              } @else {
                @for (item of navItems; track item) {
                  <button
                    type="button"
                    class="mn-app-nav-item"
                    [class.is-active]="activeNav === item"
                    (click)="selectNav(item)"
                  >
                    <span class="mn-app-nav-dot" [style.background]="activeNav === item ? '#FFFFFF' : orgConfig.accentColor"></span>
                    <span>{{ item }}</span>
                  </button>
                }
              }
            </nav>
          </div>

          <div class="mn-app-sidebar-foot">
            <div class="mn-app-mock-note">
              Live Workspace &bull; {{ u.roleLabel }}
            </div>
            <button type="button" class="mn-app-sidebar-logout" (click)="authService.logout()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <!-- Software Main Area -->
        <div class="mn-app-main">
          <!-- Clean Header Navigation -->
          <header class="mn-app-topbar">
            <div class="mn-app-topbar-left">
              <button
                type="button"
                class="mn-app-mobile-btn"
                (click)="mobileSidebarOpen = !mobileSidebarOpen"
                aria-label="Toggle sidebar menu"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M4 7H20M4 12H20M4 17H20" />
                </svg>
              </button>

              <span class="mn-role-pill" [style.background]="orgConfig.accentColor">{{ u.roleLabel }}</span>
              <span class="mn-app-topbar-org">
                {{ u.role === 'super-admin' ? 'ManageZio • Global Control Plane' : u.organizationName + ' • ' + u.branchName }}
              </span>
            </div>

            <div class="mn-app-topbar-right">
              <!-- Theme Toggle -->
              <button
                type="button"
                class="mn-app-icon-btn"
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

              <!-- Notifications Dropdown -->
              <div class="mn-app-dropdown-wrap">
                <button
                  type="button"
                  class="mn-app-icon-btn"
                  (click)="notificationsOpen = !notificationsOpen; profileOpen = false"
                  aria-label="Notifications"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  <span class="mn-app-bell-dot"></span>
                </button>

                @if (notificationsOpen) {
                  <div class="mn-app-dropdown" role="menu">
                    <div class="mn-app-dropdown-head">
                      <strong>Notifications</strong>
                      <span>{{ u.role === 'super-admin' ? 'Platform' : orgConfig.label }}</span>
                    </div>
                    @for (act of orgConfig.activities; track act.title) {
                      <div class="mn-app-notif-item">
                        <p>{{ act.title }}</p>
                        <span>{{ act.actor }} &bull; {{ act.time }}</span>
                      </div>
                    } @empty {
                      <div class="mn-app-notif-item">
                        <p>No new notifications</p>
                        <span>You are all caught up</span>
                      </div>
                    }
                  </div>
                }
              </div>

              <!-- Profile Menu -->
              <div class="mn-app-dropdown-wrap">
                <button
                  type="button"
                  class="mn-app-user-chip"
                  (click)="profileOpen = !profileOpen; notificationsOpen = false"
                  aria-label="Profile menu"
                >
                  <span class="mn-app-user-avatar" [style.background]="orgConfig.accentColor">{{ initials }}</span>
                  <div class="mn-app-user-meta">
                    <strong>{{ u.name }}</strong>
                    <span>{{ u.roleLabel }}</span>
                  </div>
                </button>

                @if (profileOpen) {
                  <div class="mn-app-dropdown" role="menu">
                    <div class="mn-app-dropdown-head">
                      <strong>{{ u.name }}</strong>
                      <span>{{ u.email }}</span>
                    </div>
                    <div class="mn-app-profile-meta">
                      <div><span>Role:</span> <strong>{{ u.roleLabel }}</strong></div>
                      @if (u.role === 'super-admin') {
                        <div><span>Scope:</span> <strong>Global Platform</strong></div>
                      } @else {
                        <div><span>Org Type:</span> <strong>{{ orgConfig.label }}</strong></div>
                        <div><span>Branch:</span> <strong>{{ u.branchName }}</strong></div>
                      }
                    </div>
                    <button type="button" class="mn-app-dropdown-logout" (click)="authService.logout()">
                      Logout
                    </button>
                  </div>
                }
              </div>
            </div>
          </header>

          <!-- Workspace Content -->
          <div class="mn-app-content">
            @if (!hideDefaultOrgPanels) {
              <!-- Welcome Banner -->
              <div class="mn-role-welcome-card">
                <div class="mn-role-welcome-icon" [style.background]="orgConfig.accentColor" aria-hidden="true">
                  {{ orgConfig.logoInitials }}
                </div>
                <div class="mn-role-welcome-body">
                  <div class="mn-role-welcome-top">
                    <span class="mn-org-type-tag">{{ orgConfig.label }} Workspace</span>
                    <span class="mn-route-tag">Route: {{ u.dashboardRoute }}</span>
                  </div>
                  <h1>Welcome, {{ u.name }}</h1>
                  <p>
                    You are signed in as <strong>{{ u.roleLabel }}</strong> for
                    <strong>{{ u.organizationName }}</strong> ({{ u.branchName }}). Viewing: <strong>{{ activeNav }}</strong>.
                  </p>
                </div>
              </div>

              <!-- User & Organization Info Grid -->
              <div class="mn-role-details-grid">
                <div class="mn-role-detail-card">
                  <span class="mn-role-detail-label">User Role</span>
                  <strong class="mn-role-detail-value">{{ u.roleLabel }}</strong>
                </div>
                <div class="mn-role-detail-card">
                  <span class="mn-role-detail-label">Organization &amp; Institution</span>
                  <strong class="mn-role-detail-value">
                    {{ orgConfig.label }}
                  </strong>
                </div>
                <div class="mn-role-detail-card">
                  <span class="mn-role-detail-label">Organization &amp; Branch</span>
                  <strong class="mn-role-detail-value">{{ u.organizationName }} &bull; {{ u.branchName }}</strong>
                </div>
                <div class="mn-role-detail-card">
                  <span class="mn-role-detail-label">User Email</span>
                  <strong class="mn-role-detail-value">{{ u.email }}</strong>
                </div>
              </div>
              <div class="mn-org-stats-grid">
                @for (stat of orgConfig.stats; track stat.label) {
                  <div class="mn-org-stat-card" [class]="'tone-' + stat.tone">
                    <span class="mn-org-stat-label">{{ stat.label }}</span>
                    <strong class="mn-org-stat-value">{{ stat.value }}</strong>
                    <span class="mn-org-stat-change">{{ stat.change }}</span>
                  </div>
                }
              </div>

              <div class="mn-org-panels-grid">
                <!-- Live Organization Bar Chart -->
                <div class="mn-org-panel">
                  <div class="mn-org-panel-head">
                    <h3>{{ orgConfig.chartTitle }}</h3>
                    <span class="mn-demo-chip">Live DB</span>
                  </div>
                  <div class="mn-org-chart">
                    @for (bar of orgConfig.chartBars; track bar.label) {
                      <div class="mn-org-bar-col">
                        <div class="mn-org-bar-track">
                          <div
                            class="mn-org-bar-fill"
                            [style.height.%]="bar.value"
                            [style.background]="orgConfig.accentColor"
                          >
                            <span class="mn-org-bar-val">{{ bar.value }}%</span>
                          </div>
                        </div>
                        <span class="mn-org-bar-lbl">{{ bar.label }}</span>
                      </div>
                    }
                  </div>
                </div>

                <!-- Recent Activities & Permissions -->
                <div class="mn-org-panel">
                  <div class="mn-org-panel-head">
                    <h3>Recent {{ orgConfig.label }} Activities</h3>
                    <span class="mn-demo-chip">Live DB</span>
                  </div>
                  <div class="mn-org-activity-list">
                    @for (act of orgConfig.activities; track act.title) {
                      <div class="mn-org-activity-item">
                        <span class="mn-org-activity-dot" [style.background]="orgConfig.accentColor"></span>
                        <div>
                          <p>{{ act.title }}</p>
                          <span>{{ act.actor }} &bull; {{ act.time }}</span>
                        </div>
                      </div>
                    }
                  </div>

                  <div class="mn-org-perms">
                    <span class="mn-org-perms-label">Assigned Permissions:</span>
                    <div class="mn-org-perms-list">
                      @for (perm of u.permissions; track perm) {
                        <code>{{ perm }}</code>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }

            <!-- Role-Specific Component Slot -->
            <div class="mn-role-custom-slot">
              <ng-content />
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class RoleDashboardShellComponent implements OnInit {
  @Input() roleSubtitle = '';
  @Input() sidebarLinks?: { label: string; route: string; industries?: string[] }[];
  @Input() customNavItems: string[] | null = null;
  @Input() activeNav = 'Overview';
  @Input() hideDefaultOrgPanels = false;
  @Output() activeNavChange = new EventEmitter<string>();

  mobileSidebarOpen = false;
  notificationsOpen = false;
  profileOpen = false;
  isDark = false;

  constructor(readonly authService: AuthService) {
    if (typeof document !== 'undefined') {
      this.isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    }
  }

  ngOnInit(): void {
    const items = this.navItems;
    if (items.length && !items.includes(this.activeNav)) {
      this.activeNav = items[0];
    }
  }

  get visibleSidebarLinks(): { label: string; route: string; industries?: string[] }[] {
    const orgType = this.authService.currentUser()?.organizationType;
    return (this.sidebarLinks || []).filter(
      (link) => !link.industries?.length || (!!orgType && link.industries.includes(orgType)),
    );
  }

  get navItems(): string[] {
    return this.customNavItems?.length ? this.customNavItems : this.orgConfig.navItems;
  }

  selectNav(item: string): void {
    this.activeNav = item;
    this.mobileSidebarOpen = false;
    this.activeNavChange.emit(item);
  }

  get user(): AuthUser | null {
    return this.authService.currentUser();
  }

  get orgConfig(): OrgDashboardConfig {
    return this.authService.getOrgConfig();
  }

  get initials(): string {
    const name = this.user?.name ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    const mode = this.isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('mn-theme', mode);
    }
  }
}
