import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts empty', () => {
    expect(service.toasts()).toEqual([]);
  });

  it('show queues a toast and auto-dismisses it', () => {
    service.show('Copied');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('Copied');
    expect(service.toasts()[0].kind).toBe('success');
    vi.advanceTimersByTime(2400);
    expect(service.toasts()).toEqual([]);
  });

  it('honors custom duration', () => {
    service.show('Bye', 'info', 500);
    expect(service.toasts().length).toBe(1);
    vi.advanceTimersByTime(499);
    expect(service.toasts().length).toBe(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts()).toEqual([]);
  });

  it('dismiss removes a specific toast by id', () => {
    service.show('one');
    service.show('two');
    const target = service.toasts()[0].id;
    service.dismiss(target);
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('two');
  });
});
