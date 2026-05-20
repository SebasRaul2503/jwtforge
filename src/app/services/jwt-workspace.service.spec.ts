import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { stringToBase64Url } from '@utils/base64url';

import { JwtWorkspaceService } from './jwt-workspace.service';

function buildJwt(header: Record<string, unknown>, payload: Record<string, unknown>): string {
  return `${stringToBase64Url(JSON.stringify(header))}.${stringToBase64Url(
    JSON.stringify(payload),
  )}.sig`;
}

describe('JwtWorkspaceService', () => {
  let service: JwtWorkspaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(JwtWorkspaceService);
  });

  it('starts empty', () => {
    expect(service.rawInput()).toBe('');
    expect(service.hasInput()).toBe(false);
    expect(service.validation()).toBeNull();
    expect(service.warnings()).toEqual([]);
    expect(service.timeline()).toBeNull();
  });

  it('exposes decoded token when input is valid', () => {
    service.setInput(buildJwt({ alg: 'HS256' }, { sub: 'me', exp: 1, iss: 'a', aud: 'b' }));
    expect(service.token()?.payload.sub).toBe('me');
    expect(service.warnings().length).toBeGreaterThan(0);
    expect(service.timeline()).not.toBeNull();
  });

  it('exposes validation error on bad input', () => {
    service.setInput('garbage');
    const result = service.validation();
    expect(result?.ok).toBe(false);
    expect(service.token()).toBeNull();
  });

  it('clear resets the workspace', () => {
    service.setInput(buildJwt({ alg: 'HS256' }, { sub: 'me' }));
    service.clear();
    expect(service.rawInput()).toBe('');
    expect(service.token()).toBeNull();
  });
});
