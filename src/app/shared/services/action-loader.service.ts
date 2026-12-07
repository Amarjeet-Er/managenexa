import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ActionLoaderService {
  private readonly activeCountSignal = signal(0);
  private readonly messageSignal = signal('Processing...');
  private safetyTimer?: ReturnType<typeof setTimeout>;

  readonly isVisible = computed(() => this.activeCountSignal() > 0);
  readonly message = this.messageSignal.asReadonly();

  show(message = 'Processing...'): void {
    this.messageSignal.set(message);
    this.activeCountSignal.update((c) => c + 1);
    clearTimeout(this.safetyTimer);
    this.safetyTimer = setTimeout(() => this.reset(), 15000);
  }

  hide(): void {
    this.activeCountSignal.update((c) => Math.max(0, c - 1));
    if (this.activeCountSignal() === 0) {
      clearTimeout(this.safetyTimer);
    }
  }

  reset(): void {
    clearTimeout(this.safetyTimer);
    this.activeCountSignal.set(0);
  }
}
