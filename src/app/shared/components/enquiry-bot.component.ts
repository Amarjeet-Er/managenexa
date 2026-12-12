import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { API_ENDPOINTS } from '../../core/api-endpoints';

interface BotMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

type LeadStep = 'idle' | 'name' | 'email' | 'orgType' | 'otherOrgName' | 'requirement';

const ORG_TYPE_OPTIONS = ['Education', 'Company', 'Business', 'Factory', 'Hospital', 'Other'] as const;

@Component({
  selector: 'app-enquiry-bot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-bot-root" aria-live="polite">
      @if (isOpen()) {
        <section class="mn-bot-panel" aria-label="ManageZio AI Enquiry Assistant">
          <header class="mn-bot-head">
            <div class="mn-bot-head-info">
              <div>
                <strong>ManageZio AI Assistant</strong>
                <span><i class="mn-bot-online-dot" aria-hidden="true"></i> Enquiry Specialist &bull; Live</span>
              </div>
            </div>

            <div class="mn-bot-head-actions">
              <button
                type="button"
                class="mn-bot-head-btn"
                (click)="toggleOpen()"
                title="Close chat"
                aria-label="Close enquiry chat"
              >
                &times;
              </button>
            </div>
          </header>

          <div class="mn-bot-messages" #scrollBox>
            @for (msg of messages(); track msg.id) {
              <div class="mn-bot-msg" [class.is-user]="msg.sender === 'user'" [class.is-bot]="msg.sender === 'bot'">
                <div class="mn-bot-msg-row">
                  @if (msg.sender === 'bot') {
                    <span class="mn-bot-mini-ai" aria-hidden="true">AI</span>
                  }
                  <div class="mn-bot-bubble">{{ msg.text }}</div>
                </div>
                <small>{{ msg.time }}</small>
              </div>
            }

            @if (isTyping() || isSubmitting()) {
              <div class="mn-bot-msg is-bot">
                <div class="mn-bot-msg-row">
                  <span class="mn-bot-mini-ai" aria-hidden="true">AI</span>
                  <div class="mn-bot-bubble mn-bot-typing" aria-label="AI is typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
                <small>{{ isSubmitting() ? 'Saving enquiry...' : 'ManageZio AI is typing...' }}</small>
              </div>
            }
          </div>

          @if (leadStep() === 'idle' && !isTyping() && messages().length === 1) {
            <div class="mn-bot-chips">
              <button type="button" (click)="askQuick('Hospital & Clinic HMS')">Hospital</button>
              <button type="button" (click)="askQuick('School, College & Coaching ERP')">Education</button>
              <button type="button" (click)="askQuick('Retail & Business POS')">Business / Retail</button>
              <button type="button" (click)="askQuick('Company & Factory management')">Company / Factory</button>
              <button type="button" (click)="askQuick('Pricing & Free Trial')">Pricing</button>
              <button type="button" class="is-accent" (click)="startLeadCapture()">Start Enquiry</button>
            </div>
          }

          @if (leadStep() === 'idle' && !isTyping() && showContextualFollowup()) {
            <div class="mn-bot-chips">
              <button type="button" class="is-accent" (click)="startLeadCapture()">Book Demo / Start Enquiry</button>
            </div>
          }

          @if (leadStep() === 'orgType' && !isTyping()) {
            <div class="mn-bot-chips">
              @for (org of orgTypeOptions; track org) {
                <button
                  type="button"
                  [class.is-accent]="org === 'Other'"
                  (click)="selectOrgType(org)"
                >
                  {{ org }}
                </button>
              }
            </div>
          }

          <form class="mn-bot-input-row" (ngSubmit)="sendMessage()">
            <input
              type="text"
              [(ngModel)]="draft"
              name="botDraft"
              [placeholder]="inputPlaceholder"
              [disabled]="isSubmitting() || isTyping()"
              autocomplete="off"
            />
            <button
              type="submit"
              class="mn-bot-send-btn"
              [disabled]="!draft.trim() || isSubmitting() || isTyping()"
              aria-label="Send message"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </section>
      }

      @if (!isOpen()) {
        <button
          type="button"
          class="mn-bot-launcher"
          (click)="toggleOpen()"
          [attr.aria-expanded]="isOpen()"
          title="Live Enquiry Chat"
          aria-label="Open Live Enquiry Chat"
        >
          <span class="mn-bot-pulse-ring" aria-hidden="true"></span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <circle cx="8.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="12" cy="10.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
          </svg>
          <span class="mn-bot-live-badge" aria-hidden="true">
            <span class="mn-bot-live-ping"></span>
          </span>
        </button>
      }
    </div>
  `,
  styles: [
    `
      .mn-bot-root {
        position: fixed;
        right: 22px;
        bottom: 22px;
        z-index: 1200;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        font-family: var(--mn-font-sans, Inter, sans-serif);
      }

      .mn-bot-launcher {
        position: relative;
        width: 54px;
        height: 54px;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 50%;
        background: var(--mn-btn-bg, #0B1F4B);
        color: #ffffff;
        cursor: pointer;
        box-shadow: 0 14px 32px rgba(11, 31, 75, 0.36);
        animation: mnBotFloat 3.2s ease-in-out infinite;
        transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
      }

      .mn-bot-launcher:hover {
        transform: translateY(-3px) scale(1.06);
        background: var(--mn-btn-hover, #16377A);
        box-shadow: 0 18px 40px rgba(11, 31, 75, 0.44);
      }

      .mn-bot-launcher svg {
        display: block;
      }

      .mn-bot-live-badge {
        position: absolute;
        top: 1px;
        right: 1px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #22c55e;
        border: 2px solid #ffffff;
        box-shadow: 0 0 8px rgba(34, 197, 94, 0.75);
      }

      .mn-bot-live-ping {
        position: absolute;
        inset: -3px;
        border-radius: 50%;
        background: rgba(34, 197, 94, 0.65);
        animation: mnLivePing 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;
      }

      .mn-bot-pulse-ring {
        position: absolute;
        inset: -4px;
        border-radius: 999px;
        border: 2px solid rgba(255, 122, 0, 0.52);
        animation: mnBotPulse 2.5s ease-out infinite;
        pointer-events: none;
      }

      .mn-bot-panel {
        position: relative;
        width: min(380px, calc(100vw - 24px));
        height: min(540px, calc(100vh - 48px));
        background: #ffffff;
        color: #0f172a;
        border: 1px solid rgba(15, 23, 42, 0.08);
        border-radius: 20px;
        box-shadow: 0 28px 64px rgba(7, 22, 73, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: mnBotSlideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .mn-bot-shimmer {
        height: 3px;
        background: linear-gradient(90deg, #0077ff, #34d399, #7c3aed, #0077ff);
        background-size: 200% 100%;
        animation: mnShimmer 4s linear infinite;
      }

      .mn-bot-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 13px 14px;
        background: #0B1F4B;
        border-bottom: 2px solid #FF7A00;
        color: #ffffff;
      }

      .mn-bot-head-info {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .mn-bot-head-info strong {
        display: block;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: -0.01em;
      }

      .mn-bot-head-info span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        color: rgba(255, 255, 255, 0.86);
      }

      .mn-bot-online-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #34d399;
        box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.28);
      }

      .mn-bot-avatar {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.24);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .mn-bot-avatar svg,
      .mn-bot-head-btn svg,
      .mn-bot-send-btn svg,
      .mn-bot-launcher-icon svg {
        display: block;
        flex-shrink: 0;
      }

      .mn-bot-avatar svg {
        width: 20px;
        height: 20px;
      }

      .mn-bot-head-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .mn-bot-head-btn {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        font-size: 20px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.15s ease;
      }

      .mn-bot-head-btn:hover {
        background: rgba(255, 255, 255, 0.24);
        transform: scale(1.05);
      }

      .mn-bot-messages {
        flex: 1;
        padding: 14px 12px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 11px;
        background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
      }

      .mn-bot-messages::-webkit-scrollbar {
        width: 5px;
      }

      .mn-bot-messages::-webkit-scrollbar-thumb {
        background: rgba(100, 116, 139, 0.28);
        border-radius: 999px;
      }

      .mn-bot-msg {
        display: flex;
        flex-direction: column;
        max-width: 88%;
        animation: mnMsgIn 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .mn-bot-msg.is-bot {
        align-self: flex-start;
      }

      .mn-bot-msg.is-user {
        align-self: flex-end;
        align-items: flex-end;
      }

      .mn-bot-msg-row {
        display: flex;
        align-items: flex-end;
        gap: 7px;
      }

      .mn-bot-mini-ai {
        width: 24px;
        height: 24px;
        border-radius: 8px;
        background: #0B1F4B;
        color: #ffffff;
        font-size: 9.5px;
        font-weight: 800;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

      .mn-bot-bubble {
        padding: 11px 14px;
        border-radius: 16px;
        font-size: 13px;
        line-height: 1.5;
        white-space: pre-line;
      }

      .mn-bot-msg.is-bot .mn-bot-bubble {
        background: #ffffff;
        color: #1e293b;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 4px;
        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05);
      }

      .mn-bot-msg.is-user .mn-bot-bubble {
        background: #0B1F4B;
        color: #ffffff;
        border-bottom-right-radius: 4px;
        box-shadow: 0 4px 12px rgba(11, 31, 75, 0.22);
      }

      .mn-bot-typing {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 12px 15px;
      }

      .mn-bot-typing span {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #FF7A00;
        opacity: 0.4;
        animation: mnTypingBounce 1.1s infinite ease-in-out;
      }

      .mn-bot-typing span:nth-child(2) {
        animation-delay: 0.18s;
      }

      .mn-bot-typing span:nth-child(3) {
        animation-delay: 0.36s;
      }

      .mn-bot-msg small {
        margin-top: 4px;
        margin-left: 31px;
        font-size: 10px;
        color: #64748b;
      }

      .mn-bot-msg.is-user small {
        margin-left: 0;
      }

      .mn-bot-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 9px 11px;
        background: #ffffff;
        border-top: 1px solid #e2e8f0;
        animation: mnMsgIn 0.2s ease-out;
      }

      .mn-bot-chips button {
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.16s ease;
      }

      .mn-bot-chips button:hover {
        border-color: #FF7A00;
        background: rgba(255, 122, 0, 0.08);
        transform: translateY(-1px);
      }

      .mn-bot-chips button.is-accent {
        border-color: #FF7A00;
        background: rgba(255, 122, 0, 0.1);
        color: #E06800;
      }

      .mn-bot-input-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 11px;
        background: #ffffff;
        border-top: 1px solid #e2e8f0;
      }

      .mn-bot-input-row input {
        flex: 1;
        min-width: 0;
        padding: 9px 13px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        font-size: 13px;
        color: #0f172a;
        background: #f8fafc;
        outline: none;
        transition: border-color 0.16s ease, background 0.16s ease;
      }

      .mn-bot-input-row input:focus {
        border-color: #0B1F4B;
        background: #ffffff;
      }

      .mn-bot-send-btn {
        width: 38px;
        height: 38px;
        border: none;
        border-radius: 50%;
        background: var(--mn-btn-bg, #0B1F4B);
        color: #ffffff;
        display: grid;
        place-items: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: transform 0.16s ease, opacity 0.16s ease, background-color 0.16s ease;
      }

      .mn-bot-send-btn:hover:not(:disabled) {
        transform: scale(1.06);
        background: var(--mn-btn-hover, #16377A);
      }

      .mn-bot-send-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      :host-context([data-theme='dark']) .mn-bot-panel {
        background: #0B1F4B;
        color: #f8fafc;
        border-color: #1A3778;
      }

      :host-context([data-theme='dark']) .mn-bot-messages {
        background: #071433;
      }

      :host-context([data-theme='dark']) .mn-bot-msg.is-bot .mn-bot-bubble {
        background: #112A63;
        color: #f8fafc;
        border-color: #264A99;
      }

      :host-context([data-theme='dark']) .mn-bot-chips,
      :host-context([data-theme='dark']) .mn-bot-input-row {
        background: #0B1F4B;
        border-top-color: #1A3778;
      }

      :host-context([data-theme='dark']) .mn-bot-chips button {
        background: #112A63;
        color: #e2e8f0;
        border-color: #264A99;
      }

      :host-context([data-theme='dark']) .mn-bot-chips button.is-accent {
        background: rgba(255, 122, 0, 0.16);
        color: #FF9433;
        border-color: #FF7A00;
      }

      :host-context([data-theme='dark']) .mn-bot-input-row input {
        background: #112A63;
        color: #f8fafc;
        border-color: #264A99;
      }

      @keyframes mnBotSlideUp {
        from {
          opacity: 0;
          transform: translateY(18px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes mnMsgIn {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes mnTypingBounce {
        0%,
        80%,
        100% {
          transform: translateY(0);
          opacity: 0.35;
        }
        40% {
          transform: translateY(-4px);
          opacity: 1;
        }
      }

      @keyframes mnBotPulse {
        0% {
          transform: scale(1);
          opacity: 0.6;
        }
        100% {
          transform: scale(1.16);
          opacity: 0;
        }
      }

      @keyframes mnBotFloat {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-3px);
        }
      }

      @keyframes mnLivePing {
        0% {
          transform: scale(1);
          opacity: 0.8;
        }
        75%,
        100% {
          transform: scale(2.1);
          opacity: 0;
        }
      }

      @keyframes mnShimmer {
        0% {
          background-position: 0% 50%;
        }
        100% {
          background-position: 200% 50%;
        }
      }
    `,
  ],
})
export class EnquiryBotComponent {
  @ViewChild('scrollBox') scrollBox?: ElementRef<HTMLDivElement>;

  readonly orgTypeOptions = ORG_TYPE_OPTIONS;
  readonly isOpen = signal(false);
  readonly isTyping = signal(false);
  readonly isSubmitting = signal(false);
  readonly showContextualFollowup = signal(false);
  readonly leadStep = signal<LeadStep>('idle');
  readonly messages = signal<BotMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! Welcome to ManageZio.\nHow can I help you today? Choose an industry below or start an enquiry.',
      time: this.nowLabel(),
    },
  ]);

  draft = '';
  private nextId = 2;
  private leadData = {
    fullName: '',
    workEmail: '',
    organizationType: '',
    organizationName: '',
    requirement: '',
  };

  constructor(private readonly http: HttpClient) {}

  get inputPlaceholder(): string {
    switch (this.leadStep()) {
      case 'name':
        return 'Enter your full name...';
      case 'email':
        return 'Enter your work email...';
      case 'orgType':
        return 'Select or type: Education, Company, Business, Factory, Hospital, Other';
      case 'otherOrgName':
        return 'Enter your organization name...';
      case 'requirement':
        return 'Describe your requirement...';
      default:
        return 'Ask about ManageZio or start enquiry...';
    }
  }

  toggleOpen(): void {
    this.isOpen.update((v) => !v);
    this.scrollToBottom();
  }

  askQuick(question: string): void {
    if (this.isTyping() || this.isSubmitting()) return;
    this.draft = question;
    void this.sendMessage();
  }

  selectOrgType(orgType: string): void {
    if (this.isTyping() || this.isSubmitting()) return;
    this.draft = orgType;
    void this.sendMessage();
  }

  startLeadCapture(): void {
    if (this.isTyping() || this.isSubmitting()) return;
    this.showContextualFollowup.set(false);
    this.leadData = { fullName: '', workEmail: '', organizationType: '', organizationName: '', requirement: '' };
    this.leadStep.set('name');
    this.pushMessage('user', 'I want to submit an enquiry / book a demo.');
    void this.replyWithTyping('Great! Let me take a quick enquiry for our team.\nStep 1: What is your full name?');
  }

  resetChat(): void {
    this.showContextualFollowup.set(false);
    this.leadStep.set('idle');
    this.messages.set([
      {
        id: this.nextId++,
        sender: 'bot',
        text: 'Hi! I am ManageZio AI Assistant. Which organization are you looking to manage (Education, Company, Business, Factory, Hospital, or Other), or what enquiry can I help you with?',
        time: this.nowLabel(),
      },
    ]);
  }

  async sendMessage(): Promise<void> {
    const text = this.draft.trim();
    if (!text || this.isSubmitting() || this.isTyping()) return;

    this.draft = '';
    this.showContextualFollowup.set(false);
    this.pushMessage('user', text);

    const step = this.leadStep();
    if (step !== 'idle') {
      await this.handleLeadStep(step, text);
      return;
    }

    const reply = this.resolveEnquiryReply(text);
    await this.replyWithTyping(reply);
    if (this.leadStep() === 'idle') {
      this.showContextualFollowup.set(true);
    }
  }

  private async handleLeadStep(step: LeadStep, text: string): Promise<void> {
    if (text.toLowerCase() === 'cancel') {
      this.leadStep.set('idle');
      await this.replyWithTyping('Enquiry cancelled. Ask me anything about ManageZio anytime!');
      return;
    }

    if (step === 'name') {
      this.leadData.fullName = text;
      this.leadStep.set('email');
      await this.replyWithTyping(`Nice to meet you, ${text}! Step 2: What is your work email address?`);
      return;
    }

    if (step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        await this.replyWithTyping('Please enter a valid email address (e.g. name@company.com), or type "cancel".');
        return;
      }
      this.leadData.workEmail = text;
      this.leadStep.set('orgType');
      await this.replyWithTyping(
        'Step 3: Please choose your Organization Type below (or type it): Education, Company, Business, Factory, Hospital, or Other.',
      );
      return;
    }

    if (step === 'orgType') {
      this.leadData.organizationType = text;
      if (text.trim().toLowerCase() === 'other') {
        this.leadStep.set('otherOrgName');
        await this.replyWithTyping('You selected Other. Please enter your Organization Name:');
        return;
      }
      this.leadStep.set('requirement');
      await this.replyWithTyping('Final Step: Briefly share your requirement (branches, users, or modules needed):');
      return;
    }

    if (step === 'otherOrgName') {
      this.leadData.organizationName = text;
      this.leadStep.set('requirement');
      await this.replyWithTyping(
        `Got it (${text})! Final Step: Briefly share your requirement (branches, users, or modules needed):`,
      );
      return;
    }

    if (step === 'requirement') {
      this.leadData.requirement = text;
      this.isSubmitting.set(true);
      try {
        await firstValueFrom(
          this.http.post(API_ENDPOINTS.contact, {
            fullName: this.leadData.fullName,
            workEmail: this.leadData.workEmail,
            organizationName: this.leadData.organizationName || undefined,
            organizationType: this.leadData.organizationType,
            subject: 'Website AI Enquiry Bot Lead',
            message: this.leadData.requirement,
          }),
        );
        this.leadStep.set('idle');
        this.showContextualFollowup.set(true);
        this.pushMessage(
          'bot',
          'Thank you! Your enquiry has been saved and sent to our ManageZio team. We will contact you shortly.',
        );
      } catch {
        this.leadStep.set('idle');
        this.pushMessage(
          'bot',
          'Could not submit right now. Please try again or use our Contact page at /contact.',
        );
      } finally {
        this.isSubmitting.set(false);
      }
    }
  }

  private resolveEnquiryReply(query: string): string {
    const q = query.toLowerCase();

    if (/^(hi|hello|hey|namaste|hii)\b/.test(q)) {
      return 'Hello! I am ManageZio AI Assistant. Ask me about Education, Company, Business/Retail, Factory, Hospital, Pricing, or click "Start Enquiry" below.';
    }
    if (/(demo|callback|contact|sales|enquiry|inquiry|quote|talk)/.test(q)) {
      this.leadData = { fullName: '', workEmail: '', organizationType: '', organizationName: '', requirement: '' };
      this.leadStep.set('name');
      return 'Sure! I can register your enquiry right here.\nStep 1: What is your full name?';
    }
    if (/(hospital|clinic|patient|doctor|opd|ipd|pharmacy|lab|medical|hms)/.test(q)) {
      return 'ManageZio Hospital HMS covers Patient MRN registration, OPD appointments & tokens, Doctor EMR, IPD & Ward beds, Operation Theatre, FEFO Pharmacy, Lab & Radiology, Billing & TPA. Click "Book Demo / Start Enquiry" to schedule a walkthrough!';
    }
    if (/(school|college|coaching|education|student|teacher|exam|fee|lms|class)/.test(q)) {
      return 'ManageZio Education ERP/LMS includes Classes & Enrollments, Student & Staff Attendance, Live Classes, Assignments, Online Exams & Results, Fees & Billing, Library, Transport, Hostel, and Parent Portal.';
    }
    if (/(retail|shop|pos|business|inventory|billing|gst)/.test(q)) {
      return 'ManageZio Business & Retail includes POS billing, Inventory tracking, Multi-Branch management, and financial analytics.';
    }
    if (/(company|corporate|factory|manufacturing|plant|hr)/.test(q)) {
      return 'ManageZio Company & Factory workspaces unify employee directories, departments, multi-branch operations, role permissions, and audit logs.';
    }
    if (/(price|pricing|cost|plan|free|trial|subscription)/.test(q)) {
      return 'ManageZio offers Starter, Growth, and Enterprise plans tailored to your organization size and modules. Visit /pricing or click "Book Demo / Start Enquiry" for a custom quote.';
    }
    if (/(security|role|rbac|branch|multi|login|data)/.test(q)) {
      return 'ManageZio enforces strict multi-tenant data isolation, role-based access control across all branches, and real-time audit logs.';
    }

    return 'I am strictly limited to ManageZio platform enquiries (Education, Company, Business, Factory, Hospital, Pricing & Demo). Ask about these or click "Book Demo / Start Enquiry" to connect with our team!';
  }

  private async replyWithTyping(text: string): Promise<void> {
    this.isTyping.set(true);
    this.scrollToBottom();
    const delay = Math.min(850, Math.max(450, text.length * 6));
    await new Promise((resolve) => setTimeout(resolve, delay));
    this.isTyping.set(false);
    this.pushMessage('bot', text);
  }

  private pushMessage(sender: 'bot' | 'user', text: string): void {
    this.messages.update((list) => [
      ...list,
      { id: this.nextId++, sender, text, time: this.nowLabel() },
    ]);
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.scrollBox?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 30);
  }

  private nowLabel(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
