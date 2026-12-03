import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about-preview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="about" class="mn-about-home">
      <div class="mn-container">
        <div class="mn-about-home-grid">
          <div class="mn-about-home-copy">
            <span class="mn-section-badge">About ManageZio</span>
            <h2 class="mn-about-home-title">
              One Unified Platform Engineered for <span>Real-World Operations</span>
            </h2>
            <p class="mn-about-home-desc">
              ManageZio was built to replace fragmented spreadsheets and disconnected tools with a single,
              industry-aware SaaS operating system. Whether you run a multi-speciality hospital, a fast-moving retail
              store, an educational institution, a corporate company, or a manufacturing plant — ManageZio adapts
              automatically to your exact workflows, roles, and permissions.
            </p>
            <div class="mn-about-home-actions">
              <a routerLink="/about" class="mn-about-btn-primary">Learn More About Us &rarr;</a>
              <a routerLink="/contact" class="mn-about-btn-ghost">Talk to Our Team</a>
            </div>
          </div>

          <div class="mn-about-home-cards">
            <div class="mn-about-stat-card">
              <strong>6 Core</strong>
              <span>Organization Types</span>
              <small>Strictly isolated industry modules</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>37+</strong>
              <span>Facility &amp; Store Sub-Types</span>
              <small>Tailored for Healthcare &amp; Retail</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>RBAC</strong>
              <span>Role-Based Security</span>
              <small>Owner, Admin, Staff &amp; Client Portals</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>100%</strong>
              <span>Live Cloud Sync</span>
              <small>Real-time PostgreSQL &amp; audit logs</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .mn-about-home { padding: 72px 0; background: var(--mn-bg-subtle); border-top: var(--mn-border); border-bottom: var(--mn-border); }
    .mn-about-home-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 40px; align-items: center; }
    @media (max-width: 960px) { .mn-about-home-grid { grid-template-columns: 1fr; } }
    .mn-about-home-title { margin: 12px 0 16px; font-size: clamp(26px, 3vw, 36px); font-weight: 800; line-height: 1.18; color: var(--mn-text-heading); }
    .mn-about-home-title span { background: var(--mn-gradient-blue); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .mn-about-home-desc { margin: 0 0 24px; font-size: 15px; line-height: 1.7; color: var(--mn-text-secondary); }
    .mn-about-home-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .mn-about-btn-primary { display: inline-flex; align-items: center; padding: 12px 22px; border-radius: 12px; background: var(--mn-gradient-blue); color: #fff; font-weight: 600; font-size: 14px; text-decoration: none; box-shadow: 0 6px 18px rgba(0, 119, 255, 0.25); }
    .mn-about-btn-ghost { display: inline-flex; align-items: center; padding: 12px 20px; border-radius: 12px; border: var(--mn-border-strong, 1px solid #cbd5e1); color: var(--mn-text-heading); font-weight: 600; font-size: 14px; text-decoration: none; }
    .mn-about-home-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    @media (max-width: 520px) { .mn-about-home-cards { grid-template-columns: 1fr; } }
    .mn-about-stat-card { padding: 22px; border-radius: 16px; background: var(--mn-surface); border: var(--mn-border); display: flex; flex-direction: column; gap: 4px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; position: relative; overflow: hidden; }
    .mn-about-stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--mn-gradient-blue); opacity: .85; }
    .mn-about-stat-card:hover { transform: translateY(-4px); border-color: rgba(0, 119, 255, 0.35); box-shadow: 0 16px 32px rgba(7, 22, 73, 0.08); }
    .mn-about-stat-card strong { font-size: 28px; font-weight: 800; background: var(--mn-gradient-blue); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .mn-about-stat-card span { font-size: 14px; font-weight: 700; color: var(--mn-text-heading); }
    .mn-about-stat-card small { font-size: 12px; color: var(--mn-text-muted); }
  `],
})
export class AboutPreviewComponent {}
