import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly toastsSignal = signal<ToastItem[]>([]);
  readonly toasts = this.toastsSignal.asReadonly();

  show(type: ToastType, message: string, title?: string, durationMs = 4500): void {
    const id = this.nextId++;
    const defaultTitle =
      title ??
      (type === 'success'
        ? 'Success'
        : type === 'error'
          ? 'Error'
          : type === 'warning'
            ? 'Notice'
            : 'Info');

    const item: ToastItem = { id, type, title: defaultTitle, message };
    this.toastsSignal.update((list) => [...list, item]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(message: string, title = 'Success'): void {
    this.show('success', message, title);
  }

  error(message: string, title = 'Error'): void {
    this.show('error', message, title, 5500);
  }

  warning(message: string, title = 'Notice'): void {
    this.show('warning', message, title, 5000);
  }

  info(message: string, title = 'Info'): void {
    this.show('info', message, title);
  }

  dismiss(id: number): void {
    this.toastsSignal.update((list) => list.filter((t) => t.id !== id));
  }
}
