import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, QueryList, ViewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-otp-verify',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mn-otp-card">
      <div class="mn-otp-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </div>

      <span class="mn-otp-badge">Email Verification</span>
      <h2 class="mn-otp-title">Verify Your Email Address</h2>
      <p class="mn-otp-desc">
        Enter the 6-digit verification code sent to <strong>{{ maskedEmail }}</strong>
        @if (organizationName) { for <strong>{{ organizationName }}</strong> }.
      </p>

      @if (errorMsg) {
        <div class="mn-otp-alert is-error">{{ errorMsg }}</div>
      }

      <form class="mn-otp-form" (ngSubmit)="submitOtp()">
        <div class="mn-otp-boxes" (paste)="onPaste($event)">
          @for (digit of digits; track $index; let i = $index) {
            <input
              #otpBox
              type="text"
              inputmode="numeric"
              maxlength="1"
              autocomplete="one-time-code"
              class="mn-otp-box"
              [class.is-filled]="digits[i] !== ''"
              [value]="digits[i]"
              (input)="onDigitInput(i, $event)"
              (keydown)="onKeyDown(i, $event)"
              [attr.aria-label]="'OTP digit ' + (i + 1)"
            />
          }
        </div>

        <div class="mn-otp-sla">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>Once verified, your organization account will enter review and be activated <strong>within 24 hours</strong>.</span>
        </div>

        <button type="submit" class="mn-otp-btn-primary" [disabled]="verifying || otpValue.length !== 6">
          {{ verifying ? 'Verifying OTP...' : 'Verify OTP & Continue' }}
        </button>
      </form>

      <div class="mn-otp-footer">
        <span class="mn-otp-footer-note">Didn't receive the code?</span>
        <button type="button" class="mn-otp-link-btn" [disabled]="resending || cooldown > 0" (click)="resend()">
          {{ cooldown > 0 ? 'Resend in ' + cooldown + 's' : (resending ? 'Sending...' : 'Resend OTP') }}
        </button>
        @if (showBackButton) {
          <button type="button" class="mn-otp-link-btn is-muted" (click)="cancelled.emit()">Back to Login</button>
        }
      </div>
    </div>
  `,
  styles: [`
    .mn-otp-card { position: relative; overflow: hidden; background: var(--mn-bg-card, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 20px; padding: 32px 26px 26px; max-width: 450px; margin: 0 auto; text-align: center; box-shadow: 0 20px 45px rgba(2, 132, 199, .10); color: var(--mn-text-main, #0f172a); }
    .mn-otp-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, var(--mn-primary, #0077ff), #0ea5e9); }
    .mn-otp-icon { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 15px; background: rgba(0, 119, 255, .12); color: var(--mn-primary, #0077ff); display: flex; align-items: center; justify-content: center; }
    .mn-otp-icon svg { width: 26px; height: 26px; }
    .mn-otp-badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(0, 119, 255, .10); color: var(--mn-primary, #0077ff); text-transform: uppercase; letter-spacing: .05em; }
    .mn-otp-title { margin: 12px 0 6px; font-size: 21px; font-weight: 700; color: var(--mn-text-main, #0f172a); }
    .mn-otp-desc { margin: 0 0 18px; font-size: 13.5px; color: var(--mn-text-muted, #64748b); line-height: 1.55; }
    .mn-otp-alert { margin-bottom: 14px; padding: 10px 12px; border-radius: 10px; font-size: 13px; text-align: left; }
    .mn-otp-alert.is-error { background: rgba(239, 68, 68, .12); color: #dc2626; border: 1px solid rgba(239, 68, 68, .28); }
    .mn-otp-form { display: flex; flex-direction: column; gap: 14px; }
    .mn-otp-boxes { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; max-width: 340px; margin: 2px auto; width: 100%; }
    .mn-otp-box { width: 100%; height: 52px; text-align: center; font-size: 22px; font-weight: 700; border: 1.5px solid var(--mn-border-color, #cbd5e1); border-radius: 12px; background: var(--mn-bg-subtle, #f8fafc); color: var(--mn-text-main, #0f172a); transition: border-color .15s ease, box-shadow .15s ease, transform .1s ease; }
    .mn-otp-box.is-filled { border-color: var(--mn-primary, #0077ff); background: var(--mn-bg-card, #ffffff); }
    .mn-otp-box:focus { outline: none; border-color: var(--mn-primary, #0077ff); box-shadow: 0 0 0 3px rgba(0, 119, 255, .18); transform: translateY(-1px); }
    .mn-otp-sla { display: flex; align-items: flex-start; gap: 8px; text-align: left; font-size: 12.5px; color: var(--mn-text-muted, #475569); background: var(--mn-bg-subtle, #f8fafc); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 12px; padding: 10px 12px; line-height: 1.45; }
    .mn-otp-sla svg { width: 16px; height: 16px; flex-shrink: 0; margin-top: 2px; color: var(--mn-primary, #0077ff); }
    .mn-otp-btn-primary { border: 0; border-radius: 12px; padding: 12px 16px; background: linear-gradient(135deg, var(--mn-primary, #0077ff), #0ea5e9); color: #fff; font-weight: 600; font-size: 14.5px; cursor: pointer; box-shadow: 0 8px 18px rgba(0, 119, 255, .24); transition: opacity .15s ease; }
    .mn-otp-btn-primary:disabled { opacity: .55; cursor: not-allowed; box-shadow: none; }
    .mn-otp-footer { margin-top: 16px; display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 8px; }
    .mn-otp-footer-note { font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-otp-link-btn { border: 0; background: transparent; color: var(--mn-primary, #0077ff); font-size: 13px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
    .mn-otp-link-btn.is-muted { color: var(--mn-text-muted, #64748b); }
    .mn-otp-link-btn:disabled { color: #94a3b8; cursor: not-allowed; }
    @media (max-width: 420px) { .mn-otp-box { height: 44px; font-size: 18px; } .mn-otp-boxes { gap: 6px; } }
  `],
})
export class OtpVerifyComponent implements OnInit, OnDestroy {
  @Input({ required: true }) email = '';
  @Input() organizationName = '';
  @Input() showBackButton = false;
  @Output() verified = new EventEmitter<{ message: string }>();
  @Output() cancelled = new EventEmitter<void>();
  @ViewChildren('otpBox') otpBoxes!: QueryList<ElementRef<HTMLInputElement>>;

  digits: string[] = ['', '', '', '', '', ''];
  verifying = false;
  resending = false;
  errorMsg = '';
  cooldown = 30;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly authService: AuthService, private readonly cdr: ChangeDetectorRef) {}

  get otpValue(): string {
    return this.digits.join('');
  }

  get maskedEmail(): string {
    const raw = (this.email || '').trim();
    const atIdx = raw.indexOf('@');
    if (atIdx <= 0) return raw;
    const local = raw.slice(0, atIdx);
    const domain = raw.slice(atIdx);
    if (local.length === 1) return `*${domain}`;
    if (local.length === 2) return `${local[0]}*${domain}`;
    return `${local[0]}${'*'.repeat(local.length - 2)}${local[local.length - 1]}${domain}`;
  }

  ngOnInit(): void {
    this.startCooldown();
    setTimeout(() => this.otpBoxes?.first?.nativeElement?.focus(), 60);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private startCooldown(): void {
    if (this.timer) clearInterval(this.timer);
    this.cooldown = 30;
    this.cdr.markForCheck();
    this.timer = setInterval(() => {
      if (this.cooldown > 0) {
        this.cooldown -= 1;
        this.cdr.markForCheck();
      } else if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
        this.cdr.markForCheck();
      }
    }, 1000);
  }

  onDigitInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const raw = (input.value || '').replace(/\D/g, '');
    if (!raw) {
      this.digits[index] = '';
      input.value = '';
      return;
    }
    if (raw.length > 1) {
      this.fillFromIndex(index, raw);
      return;
    }
    this.digits[index] = raw;
    input.value = raw;
    if (index < 5) {
      this.otpBoxes?.get(index + 1)?.nativeElement?.focus();
    }
    this.cdr.markForCheck();
  }

  onKeyDown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      if (this.digits[index]) {
        this.digits[index] = '';
      } else if (index > 0) {
        this.digits[index - 1] = '';
        this.otpBoxes?.get(index - 1)?.nativeElement?.focus();
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.otpBoxes?.get(index - 1)?.nativeElement?.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.otpBoxes?.get(index + 1)?.nativeElement?.focus();
    }
    this.cdr.markForCheck();
  }

  onPaste(event: ClipboardEvent): void {
    const pasted = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    this.fillFromIndex(0, pasted);
  }

  private fillFromIndex(startIndex: number, text: string): void {
    const chars = text.split('');
    chars.forEach((ch, offset) => {
      const targetIdx = startIndex + offset;
      if (targetIdx < 6) {
        this.digits[targetIdx] = ch;
        const el = this.otpBoxes?.get(targetIdx)?.nativeElement;
        if (el) el.value = ch;
      }
    });
    const nextIdx = Math.min(5, startIndex + chars.length);
    this.otpBoxes?.get(nextIdx)?.nativeElement?.focus();
    this.cdr.markForCheck();
  }

  async submitOtp(): Promise<void> {
    const code = this.otpValue.trim();
    if (code.length !== 6) {
      this.errorMsg = 'Please enter all 6 digits of the OTP.';
      this.cdr.markForCheck();
      return;
    }
    this.verifying = true;
    this.errorMsg = '';
    this.cdr.markForCheck();
    const res = await this.authService.verifyOtpAsync(this.email, code);
    this.verifying = false;
    if (res.success) {
      this.cdr.markForCheck();
      this.verified.emit({ message: res.message });
    } else {
      this.errorMsg = res.message;
      this.cdr.markForCheck();
    }
  }

  async resend(): Promise<void> {
    if (this.resending || this.cooldown > 0) return;
    this.resending = true;
    this.errorMsg = '';
    this.cdr.markForCheck();
    const res = await this.authService.sendOtpAsync(this.email);
    this.resending = false;
    if (res.success) {
      this.digits = ['', '', '', '', '', ''];
      this.otpBoxes?.forEach((b) => (b.nativeElement.value = ''));
      this.startCooldown();
      setTimeout(() => this.otpBoxes?.first?.nativeElement?.focus(), 40);
    } else {
      this.errorMsg = res.message;
    }
    this.cdr.markForCheck();
  }
}
