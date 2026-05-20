export interface JwtPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly payload: Record<string, unknown>;
}

export const JWT_PRESETS: readonly JwtPreset[] = [
  {
    id: 'user',
    name: 'Standard user',
    description: 'A typical authenticated end-user token.',
    payload: {
      sub: 'user_01HK9X3D4P8RZTQK',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      roles: ['user'],
      iss: 'https://issuer.example.com',
      aud: 'jwtforge.dev',
    },
  },
  {
    id: 'admin',
    name: 'Admin user',
    description: 'An elevated-privilege token — triggers the suspicious-claim heuristic.',
    payload: {
      sub: 'user_01HK9YYM2VB7RZN6',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      roles: ['admin', 'user'],
      admin: true,
      iss: 'https://issuer.example.com',
      aud: 'jwtforge.dev',
    },
  },
  {
    id: 'api',
    name: 'Service API token',
    description: 'Machine-to-machine token with scopes and a client_id subject.',
    payload: {
      sub: 'svc_billing_worker',
      client_id: 'svc_billing_worker',
      scope: 'invoices:read invoices:write usage:read',
      iss: 'https://issuer.example.com',
      aud: 'billing-api.example.com',
    },
  },
];
