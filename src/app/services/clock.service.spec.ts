import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ClockService } from './clock.service';

describe('ClockService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('exposes an immediate now value in epoch seconds', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ClockService);
    expect(service.nowSeconds()).toBe(Math.floor(Date.now() / 1000));
  });

  it('updates nowSeconds on every tick', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ClockService);
    const start = service.nowSeconds();
    vi.advanceTimersByTime(2000);
    expect(service.nowSeconds()).toBe(start + 2);
  });
});
