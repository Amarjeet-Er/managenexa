import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { InstitutionType, OrganizationType } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { OtpVerifyComponent } from '../components/otp-verify/otp-verify.component';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, OtpVerifyComponent],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-signup-wrap">
        @if (pendingOtp(); as otpCtx) {
          <app-otp-verify
            [email]="otpCtx.ownerEmail"
            [organizationName]="otpCtx.organizationName"
            (verified)="onOtpVerified()"
          />
        } @else {
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <h1 class="mn-auth-title">Register Your Organization</h1>
            <p class="mn-auth-subtitle">
              Create your free ManageZio workspace — select your organization type to unlock tailored modules, portals, and roles.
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
                  <select id="inst-type" name="educationSubType" [(ngModel)]="educationSubType" (ngModelChange)="onEducationSubTypeChange()" class="mn-auth-select">
                    @for (edu of educationSubTypes; track edu.label) {
                      <option [value]="edu.label">{{ edu.label }}</option>
                    }
                  </select>
                </div>
              } @else if (organizationType === 'other') {
                <div class="mn-auth-field">
                  <label for="custom-sub-type">Sub-Organization Type</label>
                  <div class="mn-auth-input-wrap">
                    <span class="mn-auth-input-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    </span>
                    <input
                      id="custom-sub-type"
                      name="customSubType"
                      type="text"
                      required
                      [(ngModel)]="customSubType"
                      placeholder="Enter your sub-organization type"
                    />
                  </div>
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
              @if (isSubmitting()) {
                <span class="mn-auth-spinner" aria-hidden="true"></span>
                <span>Registering</span>
              } @else {
                <span>Register Organization</span>
              }
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>Already registered?</span>
            <a routerLink="/login">Login to Workspace</a>
          </div>
        </div>
        }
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
  educationSubType = 'Government School';
  subType = 'Private Limited Company';
  customSubType = '';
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

  readonly educationSubTypes: { label: string; institutionType: InstitutionType }[] = [
    { label: 'Government School', institutionType: 'school' },
    { label: 'Private School', institutionType: 'school' },
    { label: 'Primary School', institutionType: 'school' },
    { label: 'Secondary School', institutionType: 'school' },
    { label: 'Senior Secondary School', institutionType: 'school' },
    { label: 'College', institutionType: 'college' },
    { label: 'University', institutionType: 'college' },
    { label: 'Engineering College', institutionType: 'college' },
    { label: 'Medical College', institutionType: 'college' },
    { label: 'Coaching Institute', institutionType: 'coaching' },
  ];

  readonly subTypesMap: Record<Exclude<OrganizationType, 'education'>, string[]> = {
    company: [
      'Private Limited Company',
      'Public Limited Company',
      'Government Company',
      'Multinational Company (MNC)',
      'Startup Company',
      'Partnership Firm',
      'Sole Proprietorship',
      'Limited Liability Partnership (LLP)',
      'Manufacturing Company',
      'Service-Based Company',
    ],
    business: [
      'Retail Store',
      'General Store',
      'Grocery Store',
      'Supermarket',
      'Hypermarket',
      'Departmental Store',
      'Shopping Mall',
      'Wholesale Store',
      'E-Commerce Store',
      'Fashion Store',
      'Electronics Store',
      'Specialty Store',
    ],
    factory: [
      'Food Processing Factory',
      'Textile Factory',
      'Automobile Factory',
      'Pharmaceutical Factory',
      'Chemical Factory',
      'Plastic Factory',
      'Electronics Factory',
      'Steel Factory',
      'Paper Factory',
      'Dairy Products Factory',
    ],
    hospital: [
      'Government Hospital',
      'Private Hospital',
      'General Hospital',
      'District Hospital',
      'Civil Hospital',
      'Community Health Centre (CHC)',
      'Primary Health Centre (PHC)',
      'Multispeciality Hospital',
      'Medical College Hospital',
      'Maternity Hospital',
      "Children's Hospital",
      'Super Speciality Hospital',
    ],
    other: ['NGO', 'Association', 'Government Body', 'Other'],
  };

  get subOrgTypes(): string[] {
    if (this.organizationType === 'education') return [];
    return this.subTypesMap[this.organizationType] ?? ['General', 'Other'];
  }

  onOrgTypeChange(): void {
    if (this.organizationType === 'education') {
      this.onEducationSubTypeChange();
    } else {
      this.subType = this.subOrgTypes[0] ?? 'General';
      this.customSubType = '';
    }
  }

  onEducationSubTypeChange(): void {
    const match = this.educationSubTypes.find((e) => e.label === this.educationSubType);
    this.institutionType = match?.institutionType ?? 'school';
  }

  onSubTypeChange(): void {
    if (this.subType !== 'Other') {
      this.customSubType = '';
    }
  }

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) { }

  async onSubmit(): Promise<void> {
    if (this.isSubmitting() || this.pendingOtp()) return;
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

    if (this.organizationType === 'other' && !this.customSubType.trim()) {
      this.errorMessage.set('Please enter your Sub-Organization Type.');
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
          ? { institutionType: this.institutionType, subType: this.educationSubType }
          : { subType: this.organizationType === 'other' ? this.customSubType.trim() : this.subType }),
      });

      if (!result.success) {
        this.errorMessage.set(result.message);
        return;
      }

      this.pendingOtp.set({
        organizationId: result.organizationId || '',
        organizationName: result.organizationName || this.organizationName,
        ownerEmail: result.ownerEmail || this.email,
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }

  readonly pendingOtp = signal<{
    organizationId: string;
    organizationName: string;
    ownerEmail: string;
  } | null>(null);

  onOtpVerified(): void {
    const ctx = this.pendingOtp();
    void this.router.navigate(['/registration-success'], {
      state: {
        organizationId: ctx?.organizationId ?? '',
        organizationName: ctx?.organizationName ?? '',
        ownerEmail: ctx?.ownerEmail ?? '',
      },
    });
  }
}
