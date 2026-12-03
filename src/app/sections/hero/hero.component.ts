import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

interface DashboardStat {
  label: string;
  value: string;
  trend: string;
  trendType: 'up' | 'info';
  iconBg: string;
  iconColor: string;
  icon: 'people' | 'cap' | 'dollar' | 'chart';
}

interface ActivityItem {
  initials: string;
  avatarBg: string;
  avatarColor: string;
  text: string;
  time: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="home" class="mn-hero">
      <div class="mn-hero-bg-orb mn-orb-1" aria-hidden="true"></div>
      <div class="mn-hero-bg-orb mn-orb-2" aria-hidden="true"></div>

      <div class="mn-hero-container">
        <!-- Left Column: Marketing Copy -->
        <div class="mn-hero-content">
          <div class="mn-hero-badge mn-fade mn-delay-1">
            <span class="mn-badge-star" aria-hidden="true">&#10022;</span>
            <span>One Platform. Unlimited Possibilities.</span>
          </div>

          <h1 class="mn-hero-title mn-fade mn-delay-2">
            Manage Everything. From
            <span class="mn-hero-gradient-text">One Powerful Platform.</span>
          </h1>

          <div class="mn-hero-rotator mn-fade mn-delay-2" aria-live="polite">
            <span class="mn-rotator-dot" aria-hidden="true"></span>
            <span>Built for:</span>
            <strong class="mn-rotator-word">{{ rotatingOrgs[activeOrgIndex] }}</strong>
          </div>

          <p class="mn-hero-desc mn-fade mn-delay-3">
            ManageZio brings your entire organization together across Healthcare &amp; Hospital, Retail &amp; Commerce,
            Education, Company, Factory, and Other organizations &mdash; all from one intelligent platform.
          </p>

          <div class="mn-hero-actions mn-fade mn-delay-4">
            <a class="mn-btn-primary" routerLink="/pricing">
              Get Started Free
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M3.75 9H14.25M14.25 9L9.75 4.5M14.25 9L9.75 13.5"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </a>

            <a class="mn-btn-outline" routerLink="/features">
              Explore Features
            </a>
          </div>

          <ul class="mn-trust-row mn-fade mn-delay-5" aria-label="Platform highlights">
            @for (badge of trustBadges; track badge) {
              <li class="mn-trust-item">
                <span class="mn-trust-check" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 5"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>
                <span>{{ badge }}</span>
              </li>
            }
          </ul>
        </div>

        <!-- Right Column: Interactive HTML/CSS SaaS Dashboard Mockup -->
        <div class="mn-hero-visual mn-fade mn-delay-3">
          <div class="mn-dashboard-3d">
            <div class="mn-dashboard-float">
              <div class="mn-dashboard-shell" role="img" aria-label="ManageZio unified analytics dashboard preview">
                <!-- Dark Sidebar -->
                <aside class="mn-dash-sidebar">
                  <div class="mn-dash-brand">
                    <span class="mn-dash-logo" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <rect width="24" height="24" rx="6" fill="#0077FF" />
                        <path
                          d="M4.5 16.5V8L8.5 12.5L12.5 8V16.5"
                          stroke="#FFFFFF"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                        <path
                          d="M14.5 8.5H19.5L14.5 16.5H19.5"
                          stroke="#C4B5FD"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </span>
                    <span class="mn-dash-brand-text">ManageZio</span>
                  </div>

                  <div class="mn-dash-nav">
                    <div class="mn-dash-nav-item is-active">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="2" y="2" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4" />
                        <rect x="9" y="2" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4" />
                        <rect x="2" y="9" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4" />
                        <rect x="9" y="9" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4" />
                      </svg>
                      <span>Dashboard</span>
                    </div>

                    <div class="mn-dash-nav-item">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="6" cy="5.2" r="2.2" stroke="currentColor" stroke-width="1.4" />
                        <path
                          d="M2 13C2 10.8 3.8 9.5 6 9.5C8.2 9.5 10 10.8 10 13"
                          stroke="currentColor"
                          stroke-width="1.4"
                          stroke-linecap="round"
                        />
                        <circle cx="11.5" cy="5.8" r="1.6" stroke="currentColor" stroke-width="1.3" />
                        <path
                          d="M11 9.8C12.7 10 14 11.1 14 12.8"
                          stroke="currentColor"
                          stroke-width="1.3"
                          stroke-linecap="round"
                        />
                      </svg>
                      <span>Employees</span>
                    </div>

                    <div class="mn-dash-nav-item">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M8 2.5L14 5.5L8 8.5L2 5.5L8 2.5Z"
                          stroke="currentColor"
                          stroke-width="1.4"
                          stroke-linejoin="round"
                        />
                        <path
                          d="M4.5 7V11C4.5 12.2 6.1 13.2 8 13.2C9.9 13.2 11.5 12.2 11.5 11V7"
                          stroke="currentColor"
                          stroke-width="1.4"
                          stroke-linecap="round"
                        />
                      </svg>
                      <span>Students</span>
                    </div>

                    <div class="mn-dash-nav-item">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M2.5 13.5H13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                        <path
                          d="M4.5 11V8M8 11V5M11.5 11V3.5"
                          stroke="currentColor"
                          stroke-width="1.6"
                          stroke-linecap="round"
                        />
                      </svg>
                      <span>Analytics</span>
                    </div>
                  </div>

                  <div class="mn-dash-sidebar-foot">
                    <div class="mn-status-dot"></div>
                    <span>All Systems Synced</span>
                  </div>
                </aside>

                <!-- Main Dashboard Workspace -->
                <div class="mn-dash-main">
                  <!-- Top Bar -->
                  <div class="mn-dash-topbar">
                    <div>
                      <div class="mn-dash-heading">Dashboard Overview</div>
                      <div class="mn-dash-sub">Live organizational metrics</div>
                    </div>

                    <div class="mn-dash-tools">
                      <div class="mn-dash-search">
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4" />
                          <path
                            d="M10.5 10.5L13.5 13.5"
                            stroke="currentColor"
                            stroke-width="1.4"
                            stroke-linecap="round"
                          />
                        </svg>
                        <span>Search...</span>
                      </div>

                      <div class="mn-dash-bell">
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M12 6.5C12 4.3 10.2 2.5 8 2.5C5.8 2.5 4 4.3 4 6.5C4 9.5 2.5 10.8 2.5 10.8H13.5C13.5 10.8 12 9.5 12 6.5Z"
                            stroke="currentColor"
                            stroke-width="1.35"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M6.7 13C7 13.4 7.5 13.7 8 13.7C8.5 13.7 9 13.4 9.3 13"
                            stroke="currentColor"
                            stroke-width="1.35"
                            stroke-linecap="round"
                          />
                        </svg>
                        <span class="mn-bell-dot"></span>
                      </div>

                      <div class="mn-dash-avatar">AK</div>
                    </div>
                  </div>

                  <!-- 4 Stat Cards Row -->
                  <div class="mn-stats-grid">
                    @for (stat of stats; track stat.label) {
                      <div class="mn-stat-card">
                        <div class="mn-stat-top">
                          <span class="mn-stat-label">{{ stat.label }}</span>
                          <span class="mn-stat-icon" [style.background]="stat.iconBg" [style.color]="stat.iconColor">
                            @if (stat.icon === 'people') {
                              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <circle cx="6" cy="5.2" r="2" stroke="currentColor" stroke-width="1.4" />
                                <path
                                  d="M2.2 12.5C2.2 10.6 3.9 9.3 6 9.3C8.1 9.3 9.8 10.6 9.8 12.5"
                                  stroke="currentColor"
                                  stroke-width="1.4"
                                  stroke-linecap="round"
                                />
                                <circle cx="11.3" cy="5.8" r="1.5" stroke="currentColor" stroke-width="1.3" />
                                <path
                                  d="M10.8 9.6C12.4 9.8 13.7 10.9 13.7 12.5"
                                  stroke="currentColor"
                                  stroke-width="1.3"
                                  stroke-linecap="round"
                                />
                              </svg>
                            }
                            @if (stat.icon === 'cap') {
                              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path
                                  d="M8 2.8L13.8 5.6L8 8.4L2.2 5.6L8 2.8Z"
                                  stroke="currentColor"
                                  stroke-width="1.4"
                                  stroke-linejoin="round"
                                />
                                <path
                                  d="M4.6 7V10.8C4.6 11.9 6.1 12.8 8 12.8C9.9 12.8 11.4 11.9 11.4 10.8V7"
                                  stroke="currentColor"
                                  stroke-width="1.4"
                                  stroke-linecap="round"
                                />
                              </svg>
                            }
                            @if (stat.icon === 'dollar') {
                              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="M8 2.3V13.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                                <path
                                  d="M10.8 4.8C10.8 3.9 9.6 3.3 8 3.3C6.4 3.3 5.2 4 5.2 5C5.2 6.2 6.5 6.6 8 7C9.5 7.4 10.9 7.8 10.9 9.2C10.9 10.4 9.6 11.2 8 11.2C6.3 11.2 5.1 10.5 5 9.5"
                                  stroke="currentColor"
                                  stroke-width="1.4"
                                  stroke-linecap="round"
                                />
                              </svg>
                            }
                            @if (stat.icon === 'chart') {
                              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path
                                  d="M3 12.5V8.5M6.3 12.5V5.5M9.7 12.5V7M13 12.5V3.5"
                                  stroke="currentColor"
                                  stroke-width="1.6"
                                  stroke-linecap="round"
                                />
                              </svg>
                            }
                          </span>
                        </div>

                        <div class="mn-stat-value">{{ stat.value }}</div>

                        <div
                          class="mn-stat-trend"
                          [class.is-green]="stat.trendType === 'up'"
                          [class.is-blue]="stat.trendType === 'info'"
                        >
                          @if (stat.trendType === 'up') {
                            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path
                                d="M2.5 8.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5"
                                stroke="currentColor"
                                stroke-width="1.4"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                            </svg>
                          }
                          @if (stat.trendType === 'info') {
                            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path
                                d="M2 9.5V6.5M5 9.5V4M8 9.5V5.5M11 9.5V2.5"
                                stroke="currentColor"
                                stroke-width="1.4"
                                stroke-linecap="round"
                              />
                            </svg>
                          }
                          <span>{{ stat.trend }}</span>
                        </div>
                      </div>
                    }
                  </div>

                  <!-- Bottom Two Cards: Revenue Overview + Recent Activities -->
                  <div class="mn-panels-grid">
                    <div class="mn-panel">
                      <div class="mn-panel-header">
                        <span class="mn-panel-title">Revenue Overview</span>
                        <span class="mn-panel-pill">+15.2% YoY</span>
                      </div>

                      <div class="mn-chart-wrap">
                        <svg viewBox="0 0 260 112" fill="none" class="mn-revenue-svg" aria-hidden="true">
                          <defs>
                            <linearGradient id="mnAreaFill" x1="0" y1="8" x2="0" y2="96" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stop-color="#0077FF" stop-opacity="0.28" />
                              <stop offset="100%" stop-color="#0077FF" stop-opacity="0.01" />
                            </linearGradient>
                          </defs>

                          <!-- Grid lines -->
                          <line x1="10" y1="22" x2="250" y2="22" stroke="#E2E8F0" stroke-dasharray="3 3" />
                          <line x1="10" y1="48" x2="250" y2="48" stroke="#E2E8F0" stroke-dasharray="3 3" />
                          <line x1="10" y1="74" x2="250" y2="74" stroke="#E2E8F0" stroke-dasharray="3 3" />
                          <line x1="10" y1="96" x2="250" y2="96" stroke="#E2E8F0" />

                          <!-- Gradient Area -->
                          <path
                            d="M14 82 C 42 78, 52 64, 62 62 C 84 58, 92 68, 110 54 C 128 40, 140 44, 158 35 C 176 26, 188 28, 206 20 C 222 13, 236 14, 248 10 L 248 96 L 14 96 Z"
                            fill="url(#mnAreaFill)"
                          />

                          <!-- Smooth Line -->
                          <path
                            d="M14 82 C 42 78, 52 64, 62 62 C 84 58, 92 68, 110 54 C 128 40, 140 44, 158 35 C 176 26, 188 28, 206 20 C 222 13, 236 14, 248 10"
                            stroke="#0077FF"
                            stroke-width="2.4"
                            stroke-linecap="round"
                          />

                          <!-- Data Dots -->
                          <circle cx="14" cy="82" r="3" fill="#FFFFFF" stroke="#0077FF" stroke-width="2" />
                          <circle cx="62" cy="62" r="3" fill="#FFFFFF" stroke="#0077FF" stroke-width="2" />
                          <circle cx="110" cy="54" r="3" fill="#FFFFFF" stroke="#0077FF" stroke-width="2" />
                          <circle cx="158" cy="35" r="3" fill="#FFFFFF" stroke="#0077FF" stroke-width="2" />
                          <circle cx="206" cy="20" r="3" fill="#FFFFFF" stroke="#0077FF" stroke-width="2" />
                          <circle cx="248" cy="10" r="3.5" fill="#0077FF" stroke="#FFFFFF" stroke-width="1.8" />
                        </svg>

                        <div class="mn-chart-labels">
                          @for (month of months; track month) {
                            <span>{{ month }}</span>
                          }
                        </div>
                      </div>
                    </div>

                    <div class="mn-panel">
                      <div class="mn-panel-header">
                        <span class="mn-panel-title">Recent Activities</span>
                        <span class="mn-panel-dot-live">Live</span>
                      </div>

                      <div class="mn-activity-list">
                        @for (item of activities; track item.text) {
                          <div class="mn-activity-item">
                            <span
                              class="mn-activity-avatar"
                              [style.background]="item.avatarBg"
                              [style.color]="item.avatarColor"
                            >
                              {{ item.initials }}
                            </span>
                            <div class="mn-activity-body">
                              <div class="mn-activity-text">{{ item.text }}</div>
                              <div class="mn-activity-time">{{ item.time }}</div>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HeroComponent implements OnInit, OnDestroy {
  readonly rotatingOrgs: string[] = [
    'Healthcare & Hospital',
    'Retail & Commerce',
    'Education',
    'Company',
    'Factory',
    'Other Organizations',
  ];
  activeOrgIndex = 0;
  private rotateTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.rotateTimer = setInterval(() => {
      this.activeOrgIndex = (this.activeOrgIndex + 1) % this.rotatingOrgs.length;
    }, 2400);
  }

  ngOnDestroy(): void {
    if (this.rotateTimer) clearInterval(this.rotateTimer);
  }

  readonly trustBadges: string[] = ['No complexity', 'One unified platform', 'Built for every organization'];

  readonly months: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

  readonly stats: DashboardStat[] = [
    {
      label: 'Total Employees',
      value: '2,847',
      trend: '+12.5%',
      trendType: 'up',
      iconBg: 'rgba(37, 99, 235, 0.1)',
      iconColor: '#0077FF',
      icon: 'people',
    },
    {
      label: 'Total Students',
      value: '15,230',
      trend: '+8.3%',
      trendType: 'up',
      iconBg: 'rgba(139, 92, 246, 0.12)',
      iconColor: '#8B5CF6',
      icon: 'cap',
    },
    {
      label: 'Revenue',
      value: '$284,500',
      trend: '+15.2%',
      trendType: 'up',
      iconBg: 'rgba(16, 185, 129, 0.12)',
      iconColor: '#10B981',
      icon: 'dollar',
    },
    {
      label: 'Attendance',
      value: '94.2%',
      trend: 'Live rate',
      trendType: 'info',
      iconBg: 'rgba(59, 130, 246, 0.12)',
      iconColor: '#0077FF',
      icon: 'chart',
    },
  ];

  readonly activities: ActivityItem[] = [
    {
      initials: 'SR',
      avatarBg: 'rgba(37, 99, 235, 0.12)',
      avatarColor: '#0077FF',
      text: 'Payroll batch approved for 420 staff',
      time: '2 min ago',
    },
    {
      initials: 'MK',
      avatarBg: 'rgba(16, 185, 129, 0.14)',
      avatarColor: '#10B981',
      text: '128 student enrollments verified',
      time: '14 min ago',
    },
    {
      initials: 'AP',
      avatarBg: 'rgba(139, 92, 246, 0.14)',
      avatarColor: '#8B5CF6',
      text: 'Q2 finance report exported',
      time: '38 min ago',
    },
    {
      initials: 'DL',
      avatarBg: 'rgba(245, 158, 11, 0.15)',
      avatarColor: '#F59E0B',
      text: 'Shift schedule synced across 4 branches',
      time: '1 hr ago',
    },
  ];
}
