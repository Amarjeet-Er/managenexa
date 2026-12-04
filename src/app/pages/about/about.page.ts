import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { WhyChooseComponent } from '../../sections/why-choose/why-choose.component';

interface MissionPillar {
  stat: string;
  label: string;
  detail: string;
  accent: 'blue' | 'indigo' | 'emerald' | 'cyan';
}

interface CoreValue {
  title: string;
  description: string;
  icon: 'sparkles' | 'layers' | 'shield' | 'gift' | 'trending' | 'eye';
  accent: 'blue' | 'purple' | 'navy' | 'emerald' | 'indigo' | 'cyan';
}

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, RouterModule, WhyChooseComponent],
  template: `
    <!-- Story & Mission Section -->
    <section class="mn-story-section" aria-labelledby="story-heading">
      <div class="mn-container">
        <header class="mn-section-header" style="margin-bottom: 40px;">
          <h1 id="story-heading" class="mn-section-title">About ManageZio</h1>
          <p class="mn-section-subtitle" style="max-width: 820px;">
            One unified, industry-aware management platform built for modern organizations.
          </p>
        </header>

        <div class="mn-story-grid">
          <div class="mn-story-copy">
            <h2 class="mn-section-title" style="font-size: clamp(22px, 2.5vw, 28px); margin-bottom: 14px;">
              One Platform for Every Industry
            </h2>
            <p class="mn-story-paragraph">
              Managing staff, patients, customers, students, inventory, and billing across disconnected apps wastes
              hours every day and leads to costly manual errors. ManageZio brings every core operation together inside
              one fast, secure cloud workspace.
            </p>
            <p class="mn-story-paragraph">
              Built around an industry-aware architecture, ManageZio adapts to your exact organization type &mdash;
              whether you run Healthcare &amp; Hospital, Retail &amp; Commerce, Education, Company, Factory, or Other
              organizations. Each industry gets its own dedicated modules, dashboards, and workflows without clutter.
            </p>
            <p class="mn-story-paragraph">
              With strict tenant isolation, multi-branch control, and granular role-based access for Owners, Admins,
              Managers, Staff, Doctors, Patients, and Students, your entire organization stays connected and
              audit-ready from day one.
            </p>
          </div>

          <div class="mn-pillars-grid" aria-label="ManageZio platform highlights">
            @for (pillar of pillars; track pillar.label) {
              <article class="mn-pillar-card" [ngClass]="'is-' + pillar.accent">
                <div class="mn-pillar-stat">{{ pillar.stat }}</div>
                <h3 class="mn-pillar-label">{{ pillar.label }}</h3>
                <p class="mn-pillar-detail">{{ pillar.detail }}</p>
              </article>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Component -->
    <app-why-choose />

    <!-- Bottom CTA Banner -->
    <section class="mn-about-cta" aria-labelledby="about-cta-heading">
      <div class="mn-container">
        <div class="mn-about-cta-box">
          <div class="mn-about-cta-copy">
            <h2 id="about-cta-heading" class="mn-about-cta-title">Ready to Unify Your Organization?</h2>
            <p class="mn-about-cta-desc">
              Explore our free forever workspace plan or talk with our onboarding team about your branches and teams.
            </p>
          </div>
          <div class="mn-about-cta-actions">
            <a class="mn-cta-btn-primary" routerLink="/pricing">
              Get Started Free
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
            <a class="mn-cta-btn-outline" routerLink="/contact">Contact Us</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AboutPage {
  readonly pillars: MissionPillar[] = [
    {
      stat: '6+',
      label: 'Organization Types',
      detail: 'Healthcare & Hospital, Retail & Commerce, Education, Company, Factory, and Other.',
      accent: 'blue',
    },
    {
      stat: '30+',
      label: 'Integrated Modules',
      detail: 'OPD/IPD, Pharmacy, Lab, POS Billing, Inventory, Attendance, Exams, Payroll & Reports.',
      accent: 'indigo',
    },
    {
      stat: 'Role-Based',
      label: 'Access Control',
      detail: 'Separate secure portals for Owners, Admins, Managers, Staff, Doctors, Patients & Students.',
      accent: 'emerald',
    },
    {
      stat: 'Multi-Branch',
      label: 'Cloud Ready',
      detail: 'Manage a single branch or multiple locations from one unified dashboard.',
      accent: 'cyan',
    },
  ];

  readonly coreValues: CoreValue[] = [
    {
      title: 'Simplicity First',
      description: 'Clean workflows and zero clutter so teams adopt ManageZio in minutes without steep training.',
      icon: 'sparkles',
      accent: 'blue',
    },
    {
      title: 'Unified Operations',
      description: 'People, finances, attendance, inventory, and reporting connected seamlessly in one workspace.',
      icon: 'layers',
      accent: 'purple',
    },
    {
      title: 'Enterprise Security',
      description: 'Granular role-based access control and structured data isolation keep sensitive records safe.',
      icon: 'shield',
      accent: 'navy',
    },
    {
      title: 'Built for Everyone (Free)',
      description: 'Powerful management tools should never be gated behind costly enterprise contracts.',
      icon: 'gift',
      accent: 'emerald',
    },
    {
      title: 'Scalable Architecture',
      description: 'Engineered to grow smoothly from a small local shop to multi-branch institutions with thousands.',
      icon: 'trending',
      accent: 'indigo',
    },
    {
      title: 'Transparent Design',
      description: 'Clear metrics, audit visibility, and honest communication with zero hidden fees or lock-in.',
      icon: 'eye',
      accent: 'cyan',
    },
  ];
}
