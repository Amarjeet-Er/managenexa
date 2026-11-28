import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-toast-stack" aria-live="polite" aria-atomic="true">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="mn-toast" [class]="'is-' + toast.type" role="status">
          <div class="mn-toast-indicator" aria-hidden="true"></div>
          <div class="mn-toast-body">
            <strong>{{ toast.title }}</strong>
            <p>{{ toast.message }}</p>
          </div>
          <button
            type="button"
            class="mn-toast-close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .mn-toast-stack {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: min(380px, calc(100vw - 32px));
        pointer-events: none;
      }

      @media (max-width: 1024px) {
        .mn-toast-stack {
          left: 50%;
          right: auto;
          bottom: 16px;
          transform: translateX(-50%);
          width: min(420px, calc(100vw - 24px));
          align-items: center;
        }

        .mn-toast {
          width: 100%;
        }
      }

      .mn-toast {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        background: var(--mn-surface, #ffffff);
        color: var(--mn-text, #0f172a);
        border: 1px solid var(--mn-border, #e2e8f0);
        border-radius: 12px;
        padding: 12px 14px;
        box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16);
        animation: mnToastSlideIn 0.22s ease-out;
      }

      :host-context([data-theme='dark']) .mn-toast {
        background: #0f172a;
        color: #f8fafc;
        border-color: rgba(148, 163, 184, 0.25);
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
      }

      :host-context([data-theme='dark']) .mn-toast-body p {
        color: #cbd5e1;
      }

      :host-context([data-theme='dark']) .mn-toast-close {
        color: #94a3b8;
      }

      :host-context([data-theme='dark']) .mn-toast-close:hover {
        color: #f8fafc;
      }

      @media (prefers-color-scheme: dark) {
        :host-context(:root:not([data-theme='light'])) .mn-toast {
          background: #0f172a;
          color: #f8fafc;
          border-color: rgba(148, 163, 184, 0.25);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
        }

        :host-context(:root:not([data-theme='light'])) .mn-toast-body p {
          color: #cbd5e1;
        }

        :host-context(:root:not([data-theme='light'])) .mn-toast-close {
          color: #94a3b8;
        }

        :host-context(:root:not([data-theme='light'])) .mn-toast-close:hover {
          color: #f8fafc;
        }
      }

      .mn-toast-indicator {
        width: 4px;
        min-height: 36px;
        align-self: stretch;
        border-radius: 999px;
        flex-shrink: 0;
        background: #2563eb;
      }

      .mn-toast.is-success .mn-toast-indicator {
        background: #16a34a;
      }
      .mn-toast.is-error .mn-toast-indicator {
        background: #dc2626;
      }
      .mn-toast.is-warning .mn-toast-indicator {
        background: #d97706;
      }
      .mn-toast.is-info .mn-toast-indicator {
        background: #2563eb;
      }

      .mn-toast-body {
        flex: 1;
        min-width: 0;
      }

      .mn-toast-body strong {
        display: block;
        font-size: 13.5px;
        font-weight: 700;
        margin-bottom: 2px;
      }

      .mn-toast-body p {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
        color: #475569;
        word-break: break-word;
      }

      .mn-toast-close {
        background: transparent;
        border: none;
        color: #64748b;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 4px;
      }

      .mn-toast-close:hover {
        color: #0f172a;
      }

      @keyframes mnToastSlideIn {
        from {
          opacity: 0;
          transform: translateY(12px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `,
  ],
})
export class ToastContainerComponent {
  constructor(readonly toastService: ToastService) {}
}
