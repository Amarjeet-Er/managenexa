import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { InstitutionType, OrganizationType } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-signup-wrap">
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <a routerLink="/" class="mn-auth-brand" aria-label="ManageZio Home">
              <span class="mn-auth-logo" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="mnSignupLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stop-color="#0F1B4C" />
                      <stop offset="55%" stop-color="#2563EB" />
                      <stop offset="100%" stop-color="#06B6D4" />
                    </linearGradient>
                  </defs>
                  <rect width="36" height="36" rx="10" fill="url(#mnSignupLogoGrad)" />
                  <path
                    d="M6.5 25V11L12.5 19L18.5 11V25M21 11.5H29.5L21 24.5H29.5"
                    stroke="#FFFFFF"
                    stroke-width="2.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <span class="mn-auth-brand-name">Manage<span>Zio</span></span>
            </a>

            <span class="mn-demo-badge">Organization Owner Registration</span>
            <h1 class="mn-auth-title">Register Your Organization</h1>
            <p class="mn-auth-subtitle">
              Only Organization Owners can register publicly. New organizations require Super Admin approval before dashboard access.
            </p>
          </div>

          <form class="mn-auth-form" (ngSubmit)="onSubmit()" #signupForm="ngForm" novalidate>
            <!-- Owner Details -->
            <div class="mn-auth-row">
              <div class="mn-auth-field">
                <label for="owner-name">Full Name</label>
                <input
                  id="owner-name"
                  name="fullName"
                  type="text"
                  required
                  [(ngModel)]="fullName"
                  #nameRef="ngModel"
                  class="mn-auth-plain-input"
                  placeholder="Enter full name"
                />
                @if (nameRef.invalid && (nameRef.touched || submitted)) {
                  <span class="mn-auth-error">Full name is required.</span>
                }
              </div>

              <div class="mn-auth-field">
                <label for="owner-email">Email ID</label>
                <input
                  id="owner-email"
                  name="email"
                  type="email"
                  required
                  email
                  [(ngModel)]="email"
                  #emailRef="ngModel"
                  class="mn-auth-plain-input"
                  placeholder="Enter email address"
                />
                @if (emailRef.invalid && (emailRef.touched || submitted)) {
                  <span class="mn-auth-error">Valid email address is required.</span>
                }
              </div>
            </div>

            <div class="mn-auth-field">
              <label for="org-name">Organization Name</label>
              <input
                id="org-name"
                name="organizationName"
                type="text"
                required
                [(ngModel)]="organizationName"
                #orgRef="ngModel"
                class="mn-auth-plain-input"
                placeholder="Enter organization name"
              />
              @if (orgRef.invalid && (orgRef.touched || submitted)) {
                <span class="mn-auth-error">Organization name is required.</span>
              }
            </div>

            <!-- Organization Type & Sub-Organization Type -->
            <div class="mn-auth-row">
              <div class="mn-auth-field">
                <label for="org-type">Organization Type</label>
                <select id="org-type" name="organizationType" [(ngModel)]="organizationType" (ngModelChange)="onOrgTypeChange()" class="mn-auth-select">
                  @for (opt of orgTypes; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
              </div>

              @if (organizationType === 'education') {
                <div class="mn-auth-field">
                  <label for="inst-type">Sub-Organization Type</label>
                  <select id="inst-type" name="institutionType" [(ngModel)]="institutionType" class="mn-auth-select">
                    @for (inst of institutionTypes; track inst.value) {
                      <option [value]="inst.value">{{ inst.label }}</option>
                    }
                  </select>
                </div>
              } @else {
                <div class="mn-auth-field">
                  <label for="sub-type">Sub-Organization Type</label>
                  <select id="sub-type" name="subType" [(ngModel)]="subType" class="mn-auth-select">
                    @for (sub of subOrgTypes; track sub) {
                      <option [value]="sub">{{ sub }}</option>
                    }
                  </select>
                </div>
              }
            </div>

            <!-- Passwords -->
            <div class="mn-auth-row">
              <div class="mn-auth-field">
                <label for="owner-pass">Password</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="owner-pass"
                    name="password"
                    [type]="showPassword ? 'text' : 'password'"
                    required
                    minlength="6"
                    [(ngModel)]="password"
                    #passRef="ngModel"
                    placeholder="Min. 6 characters"
                  />
                  <button
                    type="button"
                    class="mn-auth-eye-btn"
                    (click)="showPassword = !showPassword"
                    [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                  >
                    {{ showPassword ? 'Hide' : 'Show' }}
                  </button>
                </div>
                @if (passRef.invalid && (passRef.touched || submitted)) {
                  <span class="mn-auth-error">Password must be at least 6 characters.</span>
                }
              </div>

              <div class="mn-auth-field">
                <label for="owner-confirm">Confirm Password</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="owner-confirm"
                    name="confirmPassword"
                    [type]="showPassword ? 'text' : 'password'"
                    required
                    [(ngModel)]="confirmPassword"
                    placeholder="Re-enter password"
                  />
                </div>
                @if (submitted && confirmPassword !== password) {
                  <span class="mn-auth-error">Passwords do not match.</span>
                }
              </div>
            </div>

            <div class="mn-auth-options">
              <label class="mn-auth-remember">
                <input type="checkbox" name="acceptTerms" [(ngModel)]="acceptTerms" />
                <span>I agree to the ManageZio Terms &amp; Conditions</span>
              </label>
            </div>

            @if (errorMessage()) {
              <div style="padding: 10px 12px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; font-size: 13px; margin-bottom: 10px;">
                {{ errorMessage() }}
              </div>
            }

            <button type="submit" class="mn-auth-submit" [disabled]="isSubmitting() || !acceptTerms">
              {{ isSubmitting() ? 'Registering...' : 'Register Organization (Owner)' }}
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>Already registered?</span>
            <a routerLink="/login">Login to Workspace</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SignupPage {
  fullName = '';
  email = '';
  organizationName = '';
  organizationType: OrganizationType = 'company';
  institutionType: InstitutionType = 'school';
  subType = 'Private Limited / Corporate';
  password = '';
  confirmPassword = '';
  acceptTerms = false;
  showPassword = false;
  submitted = false;
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  readonly orgTypes: { value: OrganizationType; label: string }[] = [
    { value: 'hospital', label: 'Healthcare & Hospital' },
    { value: 'business', label: 'Retail & Commerce' },
    { value: 'education', label: 'Education' },
    { value: 'company', label: 'Company' },
    { value: 'factory', label: 'Factory' },
    { value: 'other', label: 'Other' },
  ];

  readonly institutionTypes: { value: InstitutionType; label: string }[] = [
    { value: 'school', label: 'School' },
    { value: 'college', label: 'College' },
    { value: 'coaching', label: 'Coaching Institute' },
  ];

  readonly subTypesMap: Record<Exclude<OrganizationType, 'education'>, string[]> = {
    company: ['Private Limited / Corporate', 'IT / Software Company', 'Startup / LLP', 'Consulting Firm'],
    business: [
      'Small Retail Shop',
      'Kirana / Grocery Store',
      'General Store',
      'Medical Store / Pharmacy',
      'Supermarket',
      'Hypermarket',
      'Wholesale Shop',
      'Clothing Store',
      'Electronics Store',
      'Mobile Shop',
      'Hardware Store',
      'Furniture Showroom',
      'Jewellery Shop',
      'Cosmetics Store',
      'Restaurant / Food Outlet',
      'Multi-Branch Retail Business',
      'Distribution Business',
    ],
    factory: ['Manufacturing Plant', 'Textile / Garment Unit', 'Food / Pharma Unit', 'Warehouse / Logistics'],
    hospital: [
      'Multi-Speciality Hospital',
      'General Hospital',
      'Private Hospital',
      'Government Hospital',
      'Nursing Home',
      'Clinic',
      'Polyclinic',
      'Dental Clinic',
      'Eye Hospital',
      'Maternity Hospital',
      'Child Hospital',
      'Diagnostic Centre',
      'Pathology Laboratory',
      'Imaging Centre',
      'Physiotherapy Centre',
      'Medical Centre',
      'Day Care Centre',
      'Ambulance Service',
      'Blood Bank',
      'Pharmacy / Medical Store',
    ],
    other: ['NGO / Trust', 'Association / Club', 'Government / Public Body', 'Other'],
  };

  get subOrgTypes(): string[] {
    if (this.organizationType === 'education') return [];
    return this.subTypesMap[this.organizationType] ?? ['General'];
  }

  onOrgTypeChange(): void {
    if (this.organizationType !== 'education') {
      this.subType = this.subOrgTypes[0] ?? 'General';
    }
  }

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) { }

  async onSubmit(): Promise<void> {
    this.submitted = true;
    this.errorMessage.set('');

    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.organizationName.trim() ||
      this.password.length < 6
    ) {
      this.errorMessage.set('Please complete all required Owner and Organization fields.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Password and Confirm Password do not match.');
      return;
    }

    if (!this.acceptTerms) {
      this.errorMessage.set('You must agree to the Terms and Conditions.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      const result = await this.authService.registerOwnerAsync({
        fullName: this.fullName,
        email: this.email,
        password: this.password,
        organizationName: this.organizationName,
        organizationType: this.organizationType,
        ...(this.organizationType === 'education'
          ? { institutionType: this.institutionType, subType: this.institutionType.toUpperCase() }
          : { subType: this.subType }),
      });

      if (!result.success) {
        this.errorMessage.set(result.message);
        return;
      }

      void this.router.navigate(['/registration-success'], {
        state: {
          organizationId: result.organizationId,
          organizationName: result.organizationName,
          ownerEmail: result.ownerEmail,
        },
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
