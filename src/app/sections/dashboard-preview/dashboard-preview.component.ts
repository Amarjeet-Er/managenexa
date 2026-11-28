import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

interface StatCard {
  label: string;
  value: string;
  trend: string;
  accent: string;
  sparklinePath: string;
  sparklineFill: string;
  type: 'sparkline' | 'ring';
  ringPercent?: number;
}

interface RevenueMonth {
  month: string;
  amount: string;
  barHeight: number;
  barY: number;
  x: number;
}

interface TransactionItem {
  title: string;
  amount: string;
  date: string;
  status: 'Completed' | 'Pending';
}

interface ActivityItem {
  text: string;
  timestamp: string;
  dotColor: string;
}

interface PerformanceMetric {
  label: string;
  percentage: number;
  color: string;
}

@Component({
  selector: 'app-dashboard-preview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="dashboard-preview" class="dp-section" aria-labelledby="dp-heading">
      <div class="dp-bg-glow dp-bg-glow-left" aria-hidden="true"></div>
      <div class="dp-bg-glow dp-bg-glow-right" aria-hidden="true"></div>

      <div class="dp-container">
        <header class="dp-header">
          <span class="dp-badge">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Dashboard Preview
          </span>
          <h2 id="dp-heading" class="dp-title">Experience Smarter Management</h2>
          <p class="dp-subtitle">A glimpse into your ManageNexa dashboard with real-time insights and analytics.</p>
        </header>

        <!-- Detailed HTML/CSS Dashboard Mockup -->
        <div class="dp-mockup-shell" role="region" aria-label="ManageNexa interactive dashboard preview with demo data">
          <!-- Corner Demo Data Watermark -->
          <div class="dp-watermark" aria-hidden="true">Demo Data</div>

          <!-- Top Bar -->
          <div class="dp-topbar">
            <div class="dp-topbar-left">
              <div class="dp-window-dots" aria-hidden="true">
                <span class="dot dot-red"></span>
                <span class="dot dot-amber"></span>
                <span class="dot dot-green"></span>
              </div>
              <div class="dp-brand">
                <span class="dp-brand-icon" aria-hidden="true">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                </span>
                <span class="dp-brand-name">ManageNexa Dashboard</span>
              </div>
              <span class="dp-demo-pill">Demo Data</span>
            </div>

            <div class="dp-topbar-right">
              <div class="dp-search-mock" aria-hidden="true">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <span>Search employees, branches, reports...</span>
              </div>
              <div class="dp-avatar-mock" aria-hidden="true">MN</div>
            </div>
          </div>

          <div class="dp-body">
            <!-- Stats Grid (4 cards) -->
            <div class="dp-stats-grid">
              <div *ngFor="let stat of stats" class="dp-stat-card">
                <div class="dp-stat-info">
                  <span class="dp-stat-label">{{ stat.label }}</span>
                  <div class="dp-stat-value-row">
                    <span class="dp-stat-value">{{ stat.value }}</span>
                    <span class="dp-stat-trend" [style.color]="stat.accent">{{ stat.trend }}</span>
                  </div>
                </div>

                <div class="dp-stat-visual" aria-hidden="true">
                  <!-- Mini Sparkline SVG -->
                  <svg
                    *ngIf="stat.type === 'sparkline'"
                    viewBox="0 0 96 36"
                    class="dp-sparkline"
                    preserveAspectRatio="none"
                  >
                    <path [attr.d]="stat.sparklineFill" [attr.fill]="stat.accent" opacity="0.12" />
                    <path
                      [attr.d]="stat.sparklinePath"
                      fill="none"
                      [attr.stroke]="stat.accent"
                      stroke-width="2.2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>

                  <!-- Circular Progress Ring for Attendance -->
                  <div *ngIf="stat.type === 'ring'" class="dp-ring-wrap">
                    <svg viewBox="0 0 44 44" class="dp-ring-svg">
                      <circle cx="22" cy="22" r="17" class="dp-ring-track" />
                      <circle
                        cx="22"
                        cy="22"
                        r="17"
                        class="dp-ring-fill"
                        [style.stroke]="stat.accent"
                        [attr.stroke-dasharray]="'106.81'"
                        [attr.stroke-dashoffset]="getRingDashOffset(stat.ringPercent || 0)"
                      />
                    </svg>
                    <span class="dp-ring-text">{{ stat.ringPercent }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Two-Column Analytics & Feed Layout -->
            <div class="dp-main-grid">
              <!-- Left: Revenue Analytics -->
              <div class="dp-panel dp-revenue-panel">
                <div class="dp-panel-header">
                  <div>
                    <h3 class="dp-panel-title">Revenue Analytics</h3>
                    <p class="dp-panel-subtitle">Monthly recurring revenue (Jan – Jun)</p>
                  </div>
                  <span class="dp-growth-badge">+18.4% YoY</span>
                </div>

                <div class="dp-chart-area">
                  <svg
                    viewBox="0 0 460 220"
                    class="dp-bar-chart"
                    role="img"
                    aria-label="Bar chart showing monthly revenue from January to June"
                  >
                    <defs>
                      <linearGradient id="mnRevenueBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#3B82F6" />
                        <stop offset="100%" stop-color="#2563EB" />
                      </linearGradient>
                      <linearGradient id="mnRevenueBarPeak" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#60A5FA" />
                        <stop offset="100%" stop-color="#0F1B4C" />
                      </linearGradient>
                    </defs>

                    <!-- Horizontal Grid Lines -->
                    <g stroke="#E2E8F0" stroke-dasharray="4 4" stroke-width="1">
                      <line x1="42" y1="24" x2="444" y2="24" />
                      <line x1="42" y1="68" x2="444" y2="68" />
                      <line x1="42" y1="112" x2="444" y2="112" />
                      <line x1="42" y1="156" x2="444" y2="156" />
                    </g>
                    <line x1="42" y1="184" x2="444" y2="184" stroke="#CBD5E1" stroke-width="1" />

                    <!-- Y Axis Labels -->
                    <g fill="#94A3B8" font-size="11" font-family="Inter, sans-serif">
                      <text x="6" y="28">$100k</text>
                      <text x="12" y="72">$75k</text>
                      <text x="12" y="116">$50k</text>
                      <text x="12" y="160">$25k</text>
                    </g>

                    <!-- Monthly Bars -->
                    <g *ngFor="let item of revenueMonths; let last = last">
                      <rect
                        [attr.x]="item.x"
                        [attr.y]="item.barY"
                        width="38"
                        [attr.height]="item.barHeight"
                        rx="7"
                        [attr.fill]="last ? 'url(#mnRevenueBarPeak)' : 'url(#mnRevenueBarGrad)'"
                      />
                      <text
                        [attr.x]="item.x + 19"
                        [attr.y]="item.barY - 7"
                        text-anchor="middle"
                        fill="#334155"
                        font-size="10.5"
                        font-weight="600"
                        font-family="Inter, sans-serif"
                      >
                        {{ item.amount }}
                      </text>
                      <text
                        [attr.x]="item.x + 19"
                        y="204"
                        text-anchor="middle"
                        fill="#64748B"
                        font-size="11.5"
                        font-weight="500"
                        font-family="Inter, sans-serif"
                      >
                        {{ item.month }}
                      </text>
                    </g>
                  </svg>
                </div>

                <!-- Summary Footer inside Revenue Panel -->
                <div class="dp-revenue-footer">
                  <div class="dp-rev-kpi">
                    <span class="dp-rev-kpi-label">Total Q1–Q2</span>
                    <strong class="dp-rev-kpi-val">$418,500</strong>
                  </div>
                  <div class="dp-rev-kpi">
                    <span class="dp-rev-kpi-label">Avg. Monthly</span>
                    <strong class="dp-rev-kpi-val">$69,750</strong>
                  </div>
                  <div class="dp-rev-kpi">
                    <span class="dp-rev-kpi-label">Peak Month</span>
                    <strong class="dp-rev-kpi-val">Jun ($92k)</strong>
                  </div>
                </div>
              </div>

              <!-- Right: Two Stacked Cards -->
              <div class="dp-right-stack">
                <!-- Card 1: Recent Transactions -->
                <div class="dp-panel">
                  <div class="dp-panel-header dp-panel-header-compact">
                    <h3 class="dp-panel-title">Recent Transactions</h3>
                    <span class="dp-panel-link">4 latest</span>
                  </div>

                  <ul class="dp-tx-list">
                    <li *ngFor="let tx of transactions" class="dp-tx-item">
                      <div class="dp-tx-meta">
                        <span class="dp-tx-title">{{ tx.title }}</span>
                        <span class="dp-tx-date">{{ tx.date }}</span>
                      </div>
                      <div class="dp-tx-right">
                        <span class="dp-tx-amount">{{ tx.amount }}</span>
                        <span
                          class="dp-status-badge"
                          [ngClass]="{
                            'dp-status-completed': tx.status === 'Completed',
                            'dp-status-pending': tx.status === 'Pending',
                          }"
                        >
                          {{ tx.status }}
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>

                <!-- Card 2: Activity Timeline -->
                <div class="dp-panel">
                  <div class="dp-panel-header dp-panel-header-compact">
                    <h3 class="dp-panel-title">Activity Timeline</h3>
                    <span class="dp-panel-link">Live feed</span>
                  </div>

                  <ul class="dp-activity-list">
                    <li *ngFor="let act of activities" class="dp-activity-item">
                      <span class="dp-activity-dot" [style.background]="act.dotColor" aria-hidden="true"></span>
                      <div class="dp-activity-content">
                        <p class="dp-activity-text">{{ act.text }}</p>
                        <span class="dp-activity-time">{{ act.timestamp }}</span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- Performance Reports Section -->
            <div class="dp-panel dp-performance-panel">
              <div class="dp-panel-header dp-panel-header-compact">
                <div>
                  <h3 class="dp-panel-title">Performance Reports</h3>
                  <p class="dp-panel-subtitle">Cross-organization operational benchmarks</p>
                </div>
                <span class="dp-demo-subtle">Updated live</span>
              </div>

              <div class="dp-perf-grid">
                <div *ngFor="let metric of performanceMetrics" class="dp-perf-item">
                  <div class="dp-perf-top">
                    <span class="dp-perf-label">{{ metric.label }}</span>
                    <span class="dp-perf-value">{{ metric.percentage }}%</span>
                  </div>
                  <div
                    class="dp-progress-track"
                    role="progressbar"
                    [attr.aria-valuenow]="metric.percentage"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    [attr.aria-label]="metric.label"
                  >
                    <div
                      class="dp-progress-fill"
                      [style.width.%]="metric.percentage"
                      [style.background]="metric.color"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom CTA -->
        <div class="dp-cta">
          <p class="dp-cta-text">Experience Smarter Management</p>
          <a routerLink="/pricing" class="dp-cta-btn">
            Get Started Free
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  `,
})
export class DashboardPreviewComponent {
  readonly stats: StatCard[] = [
    {
      label: 'Total Employees',
      value: '2,847',
      trend: '+12.4%',
      accent: '#2563EB',
      sparklinePath: 'M2 28 L18 22 L34 25 L50 15 L66 18 L82 9 L94 6',
      sparklineFill: 'M2 28 L18 22 L34 25 L50 15 L66 18 L82 9 L94 6 L94 34 L2 34 Z',
      type: 'sparkline',
    },
    {
      label: 'Total Students',
      value: '15,230',
      trend: '+8.9%',
      accent: '#8B5CF6',
      sparklinePath: 'M2 30 L18 27 L34 20 L50 22 L66 13 L82 11 L94 5',
      sparklineFill: 'M2 30 L18 27 L34 20 L50 22 L66 13 L82 11 L94 5 L94 34 L2 34 Z',
      type: 'sparkline',
    },
    {
      label: 'Organizations',
      value: '24',
      trend: '+4 new',
      accent: '#F59E0B',
      sparklinePath: 'M2 29 L18 26 L34 24 L50 19 L66 16 L82 12 L94 8',
      sparklineFill: 'M2 29 L18 26 L34 24 L50 19 L66 16 L82 12 L94 8 L94 34 L2 34 Z',
      type: 'sparkline',
    },
    {
      label: 'Attendance',
      value: '94.2%',
      trend: '+1.8%',
      accent: '#10B981',
      sparklinePath: '',
      sparklineFill: '',
      type: 'ring',
      ringPercent: 94.2,
    },
  ];

  readonly revenueMonths: RevenueMonth[] = [
    { month: 'Jan', amount: '$48k', barHeight: 74, barY: 110, x: 60 },
    { month: 'Feb', amount: '$56k', barHeight: 88, barY: 96, x: 124 },
    { month: 'Mar', amount: '$64k', barHeight: 102, barY: 82, x: 188 },
    { month: 'Apr', amount: '$76k', barHeight: 120, barY: 64, x: 252 },
    { month: 'May', amount: '$82k', barHeight: 132, barY: 52, x: 316 },
    { month: 'Jun', amount: '$92k', barHeight: 148, barY: 36, x: 380 },
  ];

  readonly transactions: TransactionItem[] = [
    {
      title: 'Northside Academy — Tuition Batch',
      amount: '$14,800',
      date: 'Jun 24, 2026',
      status: 'Completed',
    },
    {
      title: 'Apex Retail — Branch License Renewal',
      amount: '$4,250',
      date: 'Jun 23, 2026',
      status: 'Completed',
    },
    {
      title: 'Metro Health — Payroll Settlement',
      amount: '$28,900',
      date: 'Jun 22, 2026',
      status: 'Pending',
    },
    {
      title: 'Horizon Corp — Enterprise Add-on',
      amount: '$6,400',
      date: 'Jun 20, 2026',
      status: 'Completed',
    },
  ];

  readonly activities: ActivityItem[] = [
    {
      text: '148 new student profiles synced to Main Campus',
      timestamp: '6 minutes ago',
      dotColor: '#2563EB',
    },
    {
      text: 'Monthly payroll run approved by HR Admin',
      timestamp: '32 minutes ago',
      dotColor: '#10B981',
    },
    {
      text: 'Branch #08 permissions updated for 12 managers',
      timestamp: '2 hours ago',
      dotColor: '#8B5CF6',
    },
    {
      text: 'Q2 attendance audit report exported as PDF',
      timestamp: '5 hours ago',
      dotColor: '#F59E0B',
    },
  ];

  readonly performanceMetrics: PerformanceMetric[] = [
    { label: 'Task Completion Rate', percentage: 92, color: '#2563EB' },
    { label: 'Branch Sync Accuracy', percentage: 98, color: '#10B981' },
    { label: 'Department Utilization', percentage: 86, color: '#8B5CF6' },
    { label: 'On-Time Attendance', percentage: 94, color: '#F59E0B' },
  ];

  getRingDashOffset(percent: number): number {
    const circumference = 2 * Math.PI * 17;
    return circumference - (percent / 100) * circumference;
  }
}
