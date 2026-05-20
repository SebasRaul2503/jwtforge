import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'info' | 'error';

export interface Toast {
  readonly id: number;
  readonly message: string;
  readonly kind: ToastKind;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private static readonly DEFAULT_DURATION = 2400;
  private nextId = 1;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(message: string, kind: ToastKind = 'success', durationMs?: number): void {
    const id = this.nextId++;
    const toast: Toast = { id, message, kind };
    this._toasts.update((list) => [...list, toast]);
    const ttl = durationMs ?? ToastService.DEFAULT_DURATION;
    setTimeout(() => this.dismiss(id), ttl);
  }

  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
