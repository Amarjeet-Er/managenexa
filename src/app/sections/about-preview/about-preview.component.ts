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
            <h2 class="mn-about-home-title">
              One Unified Platform for <span>Every Organization</span>
            </h2>
            <p class="mn-about-home-desc">
              ManageZio brings all your daily operations together in one clean cloud platform — eliminating disconnected
              spreadsheets and manual errors. Select your organization type and get the exact modules, role portals,
              and live reports your team needs.
            </p>
            <div class="mn-about-home-actions">
              <a routerLink="/about" class="mn-about-btn-primary">Learn More About Us &rarr;</a>
              <a routerLink="/contact" class="mn-about-btn-ghost">Talk to Our Team</a>
            </div>
          </div>

          <div class="mn-about-home-cards">
            <div class="mn-about-stat-card">
              <strong>6+</strong>
              <span>Organization Types</span>
              <small>Healthcare &amp; Hospital, Retail &amp; Commerce, Education, Company, Factory, and Other.</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>30+</strong>
              <span>Integrated Modules</span>
              <small>OPD/IPD, Pharmacy, Lab, POS Billing, Inventory, Attendance, Exams, Payroll &amp; Reports.</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>Role-Based</strong>
              <span>Access Control</span>
              <small>Separate secure portals for Owners, Admins, Managers, Staff, Doctors, Patients &amp; Students.</small>
            </div>
            <div class="mn-about-stat-card">
              <strong>Multi-Branch</strong>
              <span>Cloud Ready</span>
              <small>Manage a single branch or multiple locations from one unified dashboard.</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .mn-about-home { padding: clamp(44px, 5vw, 60px) 0; background: var(--mn-bg-subtle); border-top: var(--mn-border); border-bottom: var(--mn-border); }
    .mn-about-home-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 40px; align-items: center; }
    @media (max-width: 960px) { .mn-about-home-grid { grid-template-columns: 1fr; } }
    .mn-about-home-title { margin: 0 0 14px; font-size: clamp(26px, 3vw, 36px); font-weight: 800; line-height: 1.18; color: var(--mn-text-heading); }
    .mn-about-home-title span { background: var(--mn-gradient-blue); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .mn-about-home-desc { margin: 0 0 24px; font-size: 15px; line-height: 1.7; color: var(--mn-text-secondary); }
    .mn-about-home-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .mn-about-btn-primary { display: inline-flex; align-items: center; padding: 12px 22px; border-radius: 12px; background: var(--mn-gradient-blue); color: #fff; font-weight: 600; font-size: 14px; text-decoration: none; box-shadow: 0 6px 18px rgba(0, 119, 255, 0.25); }
    .mn-about-btn-ghost { display: inline-flex; align-items: center; padding: 12px 20px; border-radius: 12px; border: var(--mn-border-strong, 1px solid #cbd5e1); color: var(--mn-text-heading); font-weight: 600; font-size: 14px; text-decoration: none; }
    .mn-about-home-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    @media (max-width: 520px) { .mn-about-home-cards { grid-template-columns: 1fr; } }
    .mn-about-stat-card { padding: 20px; border-radius: 16px; background: var(--mn-surface); border: 1px solid rgba(148, 163, 184, 0.22); box-shadow: 0 6px 20px rgba(7, 22, 73, 0.05); display: flex; flex-direction: column; gap: 5px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
    .mn-about-stat-card:hover { transform: translateY(-4px); border-color: rgba(0, 119, 255, 0.35); box-shadow: 0 16px 32px rgba(7, 22, 73, 0.08); }
    .mn-about-stat-card strong { font-size: 24px; font-weight: 800; line-height: 1.2; background: var(--mn-gradient-blue); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .mn-about-stat-card span { font-size: 14px; font-weight: 700; color: var(--mn-text-heading); }
    .mn-about-stat-card small { font-size: 12.5px; line-height: 1.45; color: var(--mn-text-muted); }
  `],
})
export class AboutPreviewComponent {}
