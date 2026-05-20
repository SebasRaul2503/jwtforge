import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { LocalStorageService } from './local-storage.service';

describe('LocalStorageService', () => {
  let service: LocalStorageService;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocalStorageService);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('round-trips JSON values', () => {
    service.write('a', { hello: 'world' });
    expect(service.read<{ hello: string }>('a')).toEqual({ hello: 'world' });
  });

  it('returns null for missing keys', () => {
    expect(service.read('missing')).toBeNull();
  });

  it('returns null when stored JSON is corrupted', () => {
    window.localStorage.setItem('jwtforge:bad', 'not-json');
    expect(service.read('bad')).toBeNull();
  });

  it('removes a key', () => {
    service.write('to-remove', 1);
    service.remove('to-remove');
    expect(service.read('to-remove')).toBeNull();
  });
});
