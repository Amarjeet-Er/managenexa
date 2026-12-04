import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import type { OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { NgForm } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface ContactInfoItem {
  title: string;
  value: string;
  description: string;
  href?: string;
  icon: 'mail' | 'briefcase' | 'clock' | 'globe';
  accent: 'blue' | 'indigo' | 'emerald' | 'cyan';
}

interface ContactFormModel {
  fullName: string;
  workEmail: string;
  organizationName: string;
  organizationType: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="mn-contact-body" aria-label="Contact details and inquiry form">
      <div class="mn-container">
        <div class="mn-contact-shell-card">
          <div class="mn-contact-grid">
          <!-- Left Column: Info Cards & Onboarding Card -->
          <div class="mn-contact-info-col">
            <div class="mn-info-cards">
              @for (item of contactInfo; track item.title) {
                <article class="mn-info-card">
                  <div class="mn-info-icon" [ngClass]="'is-' + item.accent" aria-hidden="true">
                    @if (item.icon === 'mail') {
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
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    }
                    @if (item.icon === 'briefcase') {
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
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    }
                    @if (item.icon === 'clock') {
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
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    }
                    @if (item.icon === 'globe') {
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
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path
                          d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
                        />
                      </svg>
                    }
                  </div>

                  <div class="mn-info-content">
                    <h2 class="mn-info-title">{{ item.title }}</h2>
                    @if (item.href) {
                      <a class="mn-info-value mn-info-link" [href]="item.href">{{ item.value }}</a>
                    } @else {
                      <p class="mn-info-value">{{ item.value }}</p>
                    }
                    <p class="mn-info-desc">{{ item.description }}</p>
                  </div>
                </article>
              }
            </div>

            <aside class="mn-trust-card" aria-label="Quick Onboarding promise">
              <div class="mn-trust-card-header">
                <span class="mn-trust-pill">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                  ManageZio Onboarding
                </span>
              </div>
              <h3 class="mn-trust-card-title">Zero Cost. Quick Onboarding.</h3>
              <p class="mn-trust-card-text">
                Launch your complete organizational workspace in minutes with guided branch, role, and workflow setup
                whenever you need it.
              </p>
              <ul class="mn-trust-highlights">
                @for (point of onboardingPoints; track point) {
                  <li>
                    <span class="mn-trust-check" aria-hidden="true">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span>{{ point }}</span>
                  </li>
                }
              </ul>
            </aside>
          </div>

          <!-- Right Column: Interactive Contact Form -->
          <div class="mn-contact-form-col">
            <div class="mn-contact-form-card">
              @if (isSubmitted) {
                <div class="mn-success-banner" role="status" aria-live="polite">
                  <div class="mn-success-icon" aria-hidden="true">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="8 12.5 11 15.5 16.5 9.5" />
                    </svg>
                  </div>
                  <h2 class="mn-success-title">Message Sent Successfully</h2>
                  <p class="mn-success-message">
                    Thank you! Your message has been received. Our team will respond shortly.
                  </p>
                  <button type="button" class="mn-btn-secondary" (click)="resetForm()">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    Send Another Message
                  </button>
                </div>
              } @else {
                <div class="mn-form-header">
                  <h2 class="mn-form-title">Send Us a Message</h2>
                  <p class="mn-form-subtitle">
                    Tell us about your organization and requirements &mdash; our team will reply within 24 hours.
                  </p>
                </div>

                <form #contactForm="ngForm" (ngSubmit)="onSubmit(contactForm)" novalidate class="mn-contact-form">
                  <div class="mn-form-row">
                    <div class="mn-form-field">
                      <label for="contact-full-name" class="mn-form-label">
                        Full Name <span class="mn-required" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-full-name"
                        name="fullName"
                        type="text"
                        class="mn-form-control"
                        placeholder="Enter full name"
                        required
                        [(ngModel)]="formModel.fullName"
                        #fullNameCtrl="ngModel"
                        [class.is-invalid]="fullNameCtrl.invalid && (fullNameCtrl.touched || submittedAttempt)"
                      />
                      @if (fullNameCtrl.invalid && (fullNameCtrl.touched || submittedAttempt)) {
                        <p class="mn-field-error" role="alert">Please enter your full name.</p>
                      }
                    </div>

                    <div class="mn-form-field">
                      <label for="contact-work-email" class="mn-form-label">
                        Work Email <span class="mn-required" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-work-email"
                        name="workEmail"
                        type="email"
                        class="mn-form-control"
                        placeholder="Enter work email"
                        required
                        email
                        [(ngModel)]="formModel.workEmail"
                        #workEmailCtrl="ngModel"
                        [class.is-invalid]="workEmailCtrl.invalid && (workEmailCtrl.touched || submittedAttempt)"
                      />
                      @if (workEmailCtrl.invalid && (workEmailCtrl.touched || submittedAttempt)) {
                        <p class="mn-field-error" role="alert">
                          @if (workEmailCtrl.errors?.['required']) {
                            Please enter your work email address.
                          } @else {
                            Please enter a valid email address.
                          }
                        </p>
                      }
                    </div>
                  </div>

                  <div class="mn-form-row">
                    <div class="mn-form-field">
                      <label for="contact-org-name" class="mn-form-label">
                        Organization Name <span class="mn-required" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-org-name"
                        name="organizationName"
                        type="text"
                        class="mn-form-control"
                        placeholder="Enter organization name"
                        required
                        [(ngModel)]="formModel.organizationName"
                        #orgNameCtrl="ngModel"
                        [class.is-invalid]="orgNameCtrl.invalid && (orgNameCtrl.touched || submittedAttempt)"
                      />
                      @if (orgNameCtrl.invalid && (orgNameCtrl.touched || submittedAttempt)) {
                        <p class="mn-field-error" role="alert">Please enter your organization name.</p>
                      }
                    </div>

                    <div class="mn-form-field">
                      <label for="contact-org-type" class="mn-form-label">Organization Type</label>
                      <select
                        id="contact-org-type"
                        name="organizationType"
                        class="mn-form-control mn-form-select"
                        [(ngModel)]="formModel.organizationType"
                      >
                        @for (orgType of organizationTypes; track orgType) {
                          <option [value]="orgType">{{ orgType }}</option>
                        }
                      </select>
                    </div>
                  </div>

                  <div class="mn-form-field">
                    <label for="contact-subject" class="mn-form-label">Subject</label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      class="mn-form-control"
                      placeholder="Enter subject"
                      [(ngModel)]="formModel.subject"
                    />
                  </div>

                  <div class="mn-form-field mn-form-field-grow">
                    <label for="contact-message" class="mn-form-label">
                      Message <span class="mn-required" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows="5"
                      class="mn-form-control mn-form-textarea"
                      placeholder="Describe your organization, number of branches or staff, and what you'd like to manage..."
                      required
                      [(ngModel)]="formModel.message"
                      #messageCtrl="ngModel"
                      [class.is-invalid]="messageCtrl.invalid && (messageCtrl.touched || submittedAttempt)"
                    ></textarea>
                    @if (messageCtrl.invalid && (messageCtrl.touched || submittedAttempt)) {
                      <p class="mn-field-error" role="alert">Please include a brief message.</p>
                    }
                  </div>

                  <button type="submit" class="mn-submit-btn" [disabled]="isSubmitting">
                    @if (isSubmitting) {
                      <span class="mn-spinner" aria-hidden="true"></span>
                      <span>Sending Message...</span>
                    } @else {
                      <span>Send Message</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.1"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    }
                  </button>
                </form>
              }
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactPage implements OnDestroy {
  readonly onboardingPoints: string[] = [
    'Tailored modules for Healthcare, Retail, Education, Company & Factory',
    'Multi-branch & role setup completed in under 10 minutes',
    'Strict role-based access control (RBAC) & tenant data isolation',
    'Live dashboards, operational reports & full audit history',
    'Cloud-ready access across desktop, tablet & mobile',
    'Fast human support for data migration & custom workflows',
  ];

  readonly organizationTypes: string[] = [
    'Healthcare & Hospital',
    'Retail & Commerce',
    'Education',
    'Company',
    'Factory',
    'Other',
  ];

  readonly contactInfo: ContactInfoItem[] = [
    {
      title: 'Email Support',
      value: 'support@managezio.com',
      description: 'Reach out anytime for technical assistance or account help.',
      href: 'mailto:support@managezio.com',
      icon: 'mail',
      accent: 'blue',
    },
    {
      title: 'Support Hours',
      value: 'Mon - Sat, 9:00 AM - 7:00 PM',
      description: 'Dedicated team responding quickly across working days.',
      icon: 'clock',
      accent: 'emerald',
    },
  ];

  formModel: ContactFormModel = this.createEmptyModel();
  isSubmitting = false;
  isSubmitted = false;
  submittedAttempt = false;

  private submitTimer: ReturnType<typeof setTimeout> | null = null;

  onSubmit(form: NgForm): void {
    this.submittedAttempt = true;

    if (form.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.submitTimer = setTimeout(() => {
      this.isSubmitting = false;
      this.isSubmitted = true;
      this.submittedAttempt = false;
      this.submitTimer = null;
    }, 550);
  }

  resetForm(): void {
    this.formModel = this.createEmptyModel();
    this.isSubmitted = false;
    this.isSubmitting = false;
    this.submittedAttempt = false;
  }

  ngOnDestroy(): void {
    if (this.submitTimer !== null) {
      clearTimeout(this.submitTimer);
      this.submitTimer = null;
    }
  }

  private createEmptyModel(): ContactFormModel {
    return {
      fullName: '',
      workEmail: '',
      organizationName: '',
      organizationType: 'Healthcare & Hospital',
      subject: '',
      message: '',
    };
  }
}
