import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { stringToBase64Url } from '@utils/base64url';

import { WorkspaceHistoryService } from './workspace-history.service';

function jwt(suffix: string): string {
  return `${stringToBase64Url(JSON.stringify({ alg: 'HS256' }))}.${stringToBase64Url(
    JSON.stringify({ sub: suffix }),
  )}.sig`;
}

describe('WorkspaceHistoryService', () => {
  let service: WorkspaceHistoryService;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkspaceHistoryService);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('records a token and exposes it as the newest entry', () => {
    service.record(jwt('a'));
    expect(service.entries().length).toBe(1);
    expect(service.entries()[0].raw).toBe(jwt('a'));
  });

  it('deduplicates repeated tokens', () => {
    service.record(jwt('a'));
    service.record(jwt('a'));
    expect(service.entries().length).toBe(1);
  });

  it('caps history at 6 entries', () => {
    for (let i = 0; i < 10; i++) {
      service.record(jwt(`tok-${i}`));
    }
    expect(service.entries().length).toBe(6);
    // Most recent first
    expect(service.entries()[0].raw).toBe(jwt('tok-9'));
  });

  it('ignores invalid JWT shapes', () => {
    service.record('not-a-jwt');
    expect(service.entries().length).toBe(0);
  });

  it('persists across instantiations', () => {
    service.record(jwt('persist'));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const next = TestBed.inject(WorkspaceHistoryService);
    expect(next.entries()[0].raw).toBe(jwt('persist'));
  });

  it('survives corrupted persisted data', () => {
    window.localStorage.setItem('jwtforge:history.tokens.v1', '{not json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const next = TestBed.inject(WorkspaceHistoryService);
    expect(next.entries()).toEqual([]);
  });

  it('clear empties everything', () => {
    service.record(jwt('a'));
    service.clear();
    expect(service.entries()).toEqual([]);
  });
});
