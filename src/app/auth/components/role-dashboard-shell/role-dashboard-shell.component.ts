import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

import { API_ENDPOINTS } from '../../../core/api-endpoints';
import { AuthUser, OrgDashboardConfig } from '../../models/auth.model';
import { AuthService } from '../../services/auth.service';

interface ShellNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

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
              <img
                src="assets/images/managezio-logo.png?v=5"
                alt="ManageZio"
                class="mn-app-brand-logo"
              />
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
                @for (section of sidebarSections; track section.id) {
                  @if (!section.group) {
                    @for (link of section.links; track link.route) {
                      <a
                        class="mn-app-nav-item"
                        [routerLink]="link.route"
                        routerLinkActive="is-active"
                        [routerLinkActiveOptions]="{ exact: link.exact ?? true }"
                        (click)="mobileSidebarOpen = false"
                      >
                        <span class="mn-app-nav-dot" [style.background]="orgConfig.accentColor"></span>
                        <span>{{ link.label }}</span>
                      </a>
                    }
                  } @else {
                    <div class="mn-app-nav-group">
                      <button
                        type="button"
                        class="mn-app-nav-group-btn"
                        [class.is-open]="isGroupOpen(section.group)"
                        (click)="toggleGroup(section.group)"
                      >
                        <span style="display: inline-flex; align-items: center; gap: 10px;">
                          <span class="mn-app-nav-dot" [style.background]="orgConfig.accentColor"></span>
                          <span>{{ section.group }}</span>
                        </span>
                        <svg class="mn-app-nav-chevron" [class.is-open]="isGroupOpen(section.group)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                      @if (isGroupOpen(section.group)) {
                        <div class="mn-app-nav-sublist">
                          @for (link of section.links; track link.route) {
                            <a
                              class="mn-app-nav-item"
                              [routerLink]="link.route"
                              routerLinkActive="is-active"
                              [routerLinkActiveOptions]="{ exact: link.exact ?? true }"
                              (click)="mobileSidebarOpen = false"
                            >
                              <span class="mn-app-nav-dot" [style.background]="orgConfig.accentColor"></span>
                              <span>{{ link.label }}</span>
                            </a>
                          }
                        </div>
                      }
                    </div>
                  }
                }
              }
              @if (customNavItems?.length) {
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
              } @else if (!visibleSidebarLinks.length) {
                @for (section of customNavSections; track section.id) {
                  @if (!section.group) {
                    @for (item of section.items; track item) {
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
                  } @else {
                    <div class="mn-app-nav-group">
                      <button
                        type="button"
                        class="mn-app-nav-group-btn"
                        [class.is-open]="isGroupOpen(section.group)"
                        (click)="toggleGroup(section.group)"
                      >
                        <span style="display: inline-flex; align-items: center; gap: 10px;">
                          <span class="mn-app-nav-dot" [style.background]="orgConfig.accentColor"></span>
                          <span>{{ section.group }}</span>
                        </span>
                        <svg class="mn-app-nav-chevron" [class.is-open]="isGroupOpen(section.group)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                      @if (isGroupOpen(section.group)) {
                        <div class="mn-app-nav-sublist">
                          @for (item of section.items; track item) {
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
                        </div>
                      }
                    </div>
                  }
                }
              }
            </nav>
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
                  (click)="toggleNotifications()"
                  aria-label="Notifications"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  @if (unreadNotificationCount > 0) {
                    <span class="mn-app-bell-dot"></span>
                  }
                </button>

                @if (notificationsOpen) {
                  <div class="mn-app-dropdown" role="menu">
                    <div class="mn-app-dropdown-head">
                      <strong>Notifications</strong>
                      <span>{{ unreadNotificationCount > 0 ? unreadNotificationCount + ' unread' : (u.role === 'super-admin' ? 'Platform' : orgConfig.label) }}</span>
                    </div>
                    @for (n of liveNotifications; track n.id) {
                      <div
                        class="mn-app-notif-item"
                        [style.opacity]="n.isRead ? '0.68' : '1'"
                        style="cursor: pointer;"
                        (click)="markNotificationRead(n)"
                      >
                        <p><strong>{{ n.title }}</strong> &mdash; {{ n.message }}</p>
                        <span>{{ n.createdAt | date:'short' }}{{ n.isRead ? ' • Read' : ' • New' }}</span>
                      </div>
                    } @empty {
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
                    <div class="mn-app-profile-meta" style="display: flex; flex-direction: column; gap: 8px;">
                      <div style="display: flex; justify-content: space-between; gap: 12px;"><span>Role:</span> <strong>{{ u.roleLabel }}</strong></div>
                      @if (u.role === 'super-admin') {
                        <div style="display: flex; justify-content: space-between; gap: 12px;"><span>Scope:</span> <strong>Global Platform</strong></div>
                      } @else {
                        <div style="display: flex; justify-content: space-between; gap: 12px;"><span>Org Type:</span> <strong>{{ orgConfig.label }}</strong></div>
                        <div style="display: flex; justify-content: space-between; gap: 12px;"><span>Branch:</span> <strong>{{ u.branchName }}</strong></div>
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

          <footer class="mn-app-footer">
            <span>&copy; {{ currentYear }} {{ u.role === 'super-admin' ? 'ManageZio' : u.organizationName }} &bull; {{ u.role === 'super-admin' ? 'Platform Control' : orgConfig.label }}. All rights reserved.</span>
            <span>Powered by <a href="https://managezio.com" target="_blank" rel="noopener">managezio.com</a></span>
          </footer>
        </div>
      </div>
    }
  `,
})
export class RoleDashboardShellComponent implements OnInit {
  @Input() roleSubtitle = '';
  @Input() sidebarLinks?: { label: string; route: string; industries?: string[]; group?: string; exact?: boolean }[];
  @Input() customNavItems: string[] | null = null;
  @Input() activeNav = 'Overview';
  @Input() hideDefaultOrgPanels = false;
  @Output() activeNavChange = new EventEmitter<string>();

  mobileSidebarOpen = false;
  notificationsOpen = false;
  profileOpen = false;
  isDark = false;
  liveNotifications: ShellNotification[] = [];
  readonly currentYear = new Date().getFullYear();
  private openGroup: string | null = null;

  constructor(
    readonly authService: AuthService,
    private readonly router: Router,
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
  ) {
    if (typeof document !== 'undefined') {
      this.isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    }
  }

  get unreadNotificationCount(): number {
    return this.liveNotifications.filter((n) => !n.isRead).length;
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
    this.profileOpen = false;
    if (this.notificationsOpen) {
      this.loadNotifications();
    }
  }

  loadNotifications(): void {
    if (!this.authService.getAccessToken()) return;
    this.http.get<ShellNotification[]>(API_ENDPOINTS.notifications).subscribe({
      next: (rows) => {
        this.liveNotifications = rows || [];
        this.cdr.markForCheck();
      },
      error: () => {
        /* ignore background fetch errors */
      },
    });
  }

  markNotificationRead(item: ShellNotification): void {
    if (item.isRead) return;
    item.isRead = true;
    this.http.patch(`${API_ENDPOINTS.notifications}/${item.id}/read`, {}).subscribe({
      error: () => {
        /* ignore */
      },
    });
  }

  private readonly customNavGroupMap: Record<string, string> = {
    'Organizations': 'Tenants & Hub',
    'Education Hub': 'Tenants & Hub',
    'Contact Messages': 'Tenants & Hub',
    'Users & Roles': 'Platform & Access',
    'Modules & Permissions': 'Platform & Access',
    'Platform Settings': 'Platform & Access',
    'System & Audit Logs': 'Platform & Access',
    'My Classes': 'Academics',
    'Classes & Batches': 'Academics',
    'Live Classes': 'Academics',
    'Timetable': 'Academics',
    'Assignments': 'Academics',
    'Study Materials': 'Academics',
    'My Attendance': 'Exams & Library',
    'Attendance': 'Exams & Library',
    'Exams & Results': 'Exams & Library',
    'Exams & Tests': 'Exams & Library',
    'Doubts & Q&A': 'Exams & Library',
    'Library': 'Exams & Library',
    'My Fees': 'Campus & Finance',
    'Fees & Billing': 'Campus & Finance',
    'Expenses': 'Campus & Finance',
    'Transport & Hostel': 'Campus & Finance',
    'Admissions': 'Campus & Finance',
    'Student Directory': 'Campus & Finance',
    'My Work': 'Workspace & Tasks',
    'Notices': 'Workspace & Tasks',
    'Approvals': 'Workspace & Tasks',
    'My Responsibilities': 'Workspace & Tasks',
  };

  ngOnInit(): void {
    this.loadNotifications();
    const items = this.navItems;
    if (items.length && !items.includes(this.activeNav)) {
      this.activeNav = items[0];
    }
    const url = this.router.url;
    for (const section of this.sidebarSections) {
      if (section.group && section.links.some((l) => url.startsWith(l.route))) {
        this.openGroup = section.group;
        break;
      }
    }
    if (!this.openGroup && this.activeNav && this.customNavGroupMap[this.activeNav]) {
      this.openGroup = this.customNavGroupMap[this.activeNav];
    }
  }

  get visibleSidebarLinks(): { label: string; route: string; industries?: string[]; group?: string; exact?: boolean }[] {
    const orgType = this.authService.currentUser()?.organizationType;
    return (this.sidebarLinks || []).filter(
      (link) => !link.industries?.length || (!!orgType && link.industries.includes(orgType)),
    );
  }

  get sidebarSections(): Array<{ id: string; group?: string; links: { label: string; route: string; industries?: string[]; group?: string; exact?: boolean }[] }> {
    const sections: Array<{ id: string; group?: string; links: { label: string; route: string; industries?: string[]; group?: string; exact?: boolean }[] }> = [];
    const groupMap = new Map<string, { id: string; group?: string; links: { label: string; route: string; industries?: string[]; group?: string; exact?: boolean }[] }>();
    for (const link of this.visibleSidebarLinks) {
      if (!link.group) {
        sections.push({ id: `single-${link.route}`, links: [link] });
      } else {
        let sec = groupMap.get(link.group);
        if (!sec) {
          sec = { id: `group-${link.group}`, group: link.group, links: [] };
          groupMap.set(link.group, sec);
          sections.push(sec);
        }
        sec.links.push(link);
      }
    }
    return sections;
  }

  get customNavSections(): Array<{ id: string; group?: string; items: string[] }> {
    const items = this.navItems;
    if (items.length <= 5) {
      return items.map((item) => ({ id: `c-single-${item}`, items: [item] }));
    }
    const sections: Array<{ id: string; group?: string; items: string[] }> = [];
    const groupMap = new Map<string, { id: string; group?: string; items: string[] }>();
    for (const item of items) {
      const group = this.customNavGroupMap[item];
      if (!group) {
        sections.push({ id: `c-single-${item}`, items: [item] });
      } else {
        let sec = groupMap.get(group);
        if (!sec) {
          sec = { id: `c-group-${group}`, group, items: [] };
          groupMap.set(group, sec);
          sections.push(sec);
        }
        sec.items.push(item);
      }
    }
    return sections;
  }

  isGroupOpen(group: string): boolean {
    if (this.openGroup !== null) return this.openGroup === group;
    const url = this.router.url;
    return (
      this.sidebarSections.some((s) => s.group === group && s.links.some((l) => url.startsWith(l.route))) ||
      this.customNavSections.some((s) => s.group === group && s.items.includes(this.activeNav))
    );
  }

  toggleGroup(group: string): void {
    this.openGroup = this.isGroupOpen(group) ? '' : group;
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
