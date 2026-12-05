import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { IonSpinner } from '@ionic/angular';

import { ActionLoaderService } from '../services/action-loader.service';

@Component({
  selector: 'app-action-loader',
  standalone: true,
  imports: [CommonModule, IonSpinner],
  template: `
    @if (loader.isVisible()) {
      <div class="mn-action-loader-backdrop" role="status" aria-live="polite" aria-busy="true">
        <div class="mn-action-loader-card">
          <ion-spinner name="crescent"></ion-spinner>
          <span>{{ loader.message() }}</span>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .mn-action-loader-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99998;
        background: rgba(15, 23, 42, 0.42);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: all;
      }
      .mn-action-loader-card {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        padding: 14px 22px;
        border-radius: 14px;
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.28);
        box-shadow: 0 20px 40px -12px rgba(2, 6, 23, 0.6);
        font-size: 14px;
        font-weight: 600;
      }
      .mn-action-loader-card ion-spinner {
        width: 22px;
        height: 22px;
        color: #38bdf8;
      }
    `,
  ],
})
export class ActionLoaderComponent {
  constructor(readonly loader: ActionLoaderService) {}
}
