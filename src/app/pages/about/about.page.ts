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
    <!-- Top Hero Banner -->
    <section class="mn-about-hero" aria-labelledby="about-hero-title">
      <div class="mn-about-hero-pattern" aria-hidden="true">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="mn-about-dots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.4" fill="white" fill-opacity="0.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mn-about-dots)" />
        </svg>
      </div>
      <div class="mn-about-hero-orb mn-orb-left" aria-hidden="true"></div>
      <div class="mn-about-hero-orb mn-orb-right" aria-hidden="true"></div>

      <div class="mn-container mn-about-hero-inner">
        <span class="mn-about-badge">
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
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          About ManageNexa
        </span>
        <h1 id="about-hero-title" class="mn-about-hero-title">
          One Platform. Every Organization. Complete Management.
        </h1>
        <p class="mn-about-hero-subtitle">
          Our mission is to eliminate fragmented tools and empower organizations of all sizes with modern, unified
          management software &mdash; completely free forever.
        </p>
      </div>
    </section>

    <!-- Story & Mission Section -->
    <section class="mn-story-section" aria-labelledby="story-heading">
      <div class="mn-container">
        <div class="mn-story-grid">
          <div class="mn-story-copy">
            <span class="mn-section-badge">Our Story &amp; Mission</span>
            <h2 id="story-heading" class="mn-section-title">Built to Replace Fragmented Tools With Clarity</h2>
            <p class="mn-story-paragraph">
              Every day, companies, shops, schools, colleges, coaching institutes, factories, and hospitals lose
              valuable time juggling disconnected spreadsheets, paper registers, and overpriced software that only
              solves one piece of the puzzle.
            </p>
            <p class="mn-story-paragraph">
              We created ManageNexa to change that reality. Instead of forcing teams to stitch together separate apps
              for HR, attendance, payroll, student records, fee tracking, inventory, and branch oversight, ManageNexa
              brings every core operation into one intuitive, cloud-ready platform.
            </p>
            <p class="mn-story-paragraph">
              Whether you operate a single retail storefront or coordinate multiple campuses and factory branches, our
              mission remains the same: make complete organizational management accessible, reliable, and free for
              everyone.
            </p>
          </div>

          <div class="mn-pillars-grid" aria-label="ManageNexa platform highlights">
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

    <!-- Core Values Grid -->
    <section class="mn-values-section" aria-labelledby="values-heading">
      <div class="mn-container">
        <header class="mn-section-header">
          <span class="mn-section-badge">What Drives Us</span>
          <h2 id="values-heading" class="mn-section-title">Our Core Values</h2>
          <p class="mn-section-subtitle">
            Six guiding principles that shape every feature, workflow, and security decision inside ManageNexa.
          </p>
        </header>

        <div class="mn-values-grid">
          @for (value of coreValues; track value.title) {
            <article class="mn-value-card">
              <div class="mn-value-icon" [ngClass]="'is-' + value.accent" aria-hidden="true">
                @if (value.icon === 'sparkles') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path
                      d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"
                    />
                  </svg>
                }
                @if (value.icon === 'layers') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                }
                @if (value.icon === 'shield') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                }
                @if (value.icon === 'gift') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="20 12 20 22 4 22 4 12" />
                    <rect x="2" y="7" width="20" height="5" />
                    <line x1="12" y1="22" x2="12" y2="7" />
                    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                  </svg>
                }
                @if (value.icon === 'trending') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                }
                @if (value.icon === 'eye') {
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                }
              </div>

              <h3 class="mn-value-title">{{ value.title }}</h3>
              <p class="mn-value-desc">{{ value.description }}</p>
            </article>
          }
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
      stat: '8+',
      label: 'Industries Supported',
      detail: 'Tailored workflows for companies, shops, schools, colleges, factories, and hospitals.',
      accent: 'blue',
    },
    {
      stat: '16+',
      label: 'Core Modules',
      detail: 'Attendance, payroll, fees, inventory, CRM, scheduling, and live analytics unified.',
      accent: 'indigo',
    },
    {
      stat: '100%',
      label: 'Free Forever',
      detail: 'Zero license fees or paywalls blocking essential organizational operations.',
      accent: 'emerald',
    },
    {
      stat: 'Multi-Branch',
      label: 'Ready',
      detail: 'Oversee one location or dozens of branches from one centralized command center.',
      accent: 'cyan',
    },
  ];

  readonly coreValues: CoreValue[] = [
    {
      title: 'Simplicity First',
      description: 'Clean workflows and zero clutter so teams adopt ManageNexa in minutes without steep training.',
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
