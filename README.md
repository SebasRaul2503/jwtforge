<div align="center">

# 🔐 JWTForge

**A modern JWT inspector, decoder, and security analyzer that runs entirely in your browser.**

[![Angular](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/tests-83%20passing-22c55e)](#testing)
[![License](https://img.shields.io/badge/License-MIT-22c55e)](#license)

</div>

---

## Overview

**JWTForge** is a developer tool for inspecting, decoding, validating, and analyzing
JSON Web Tokens. Every operation is performed locally in the browser — **no token ever
leaves your machine**, there is no backend, and the app ships no analytics.

It is designed for engineers who routinely debug authentication flows and want a
focused, keyboard-friendly workspace that surfaces the right information at the right
time:

- **What is in this token?** Header, payload, signature, all syntax-highlighted.
- **Is it still valid?** Live timeline with phase detection and gradient progress bar.
- **Is it safe?** Security heuristics covering `alg=none`, weak algorithms, missing
  standard claims, oversized payloads, suspicious privilege claims, and inconsistent
  timestamps.
- **Can I reproduce it?** Built-in HMAC generator with curated presets.

## Screenshots

> _Screenshots coming soon — run `npm start` to view the live app at
> [http://localhost:4200](http://localhost:4200)._

```
┌────────────────────┬──────────────────────────┬─────────────────────┐
│   Encoded Token    │     Decoded Token        │  Security & Lifetime│
│   ───────────────  │     ───────────────      │  ─────────────────  │
│   eyJhbGciOiJ...   │     Header               │  Active             │
│                    │     ▸ Payload (8 claims) │  ▓▓▓▓▓▓▓░░░░ 65%    │
│   ⌘K to focus      │     ▸ Signature          │  Issued · 2h ago    │
│   [paste][copy]    │                          │  Expires · in 35m   │
│                    │                          │                     │
│   Recent tokens    │                          │  Security analysis  │
│   • eyJhbG…XYZ12   │                          │  • Missing iss      │
│   • eyJhbG…abc99   │                          │  • alg=HS256 (info) │
└────────────────────┴──────────────────────────┴─────────────────────┘
```

## Features

### Inspector

- 🧩 **Decode** header, payload, and signature with a hand-rolled JSON syntax
  highlighter (no `innerHTML`, no XSS surface).
- 🪪 **Per-segment copy** to clipboard with toast feedback.
- ⏱️ **Lifetime timeline** with phase badges (active · expired · pre-active) and a
  gradient progress bar that ticks with the wall clock.
- 🛡️ **Security analysis** sorted by severity:
  - `alg=none` (critical) — unsigned tokens cannot be trusted.
  - Missing `exp` (critical) — token never expires.
  - Weak/legacy algorithms (`HS256`, `RS256`, info).
  - Unknown algorithms outside the JWS registry.
  - Missing `iss`/`aud`.
  - Oversized tokens (> 4 KB).
  - Privilege-flagged claims (`admin`, `root`, `is_admin`…).
  - Inconsistent timestamps (`exp < iat`, negatives, non-numeric).
- 💾 **Recent tokens** persisted across reloads, with per-entry remove and
  global "Clear all".

### Generator

- 🧪 Build sample JWTs with curated presets: standard user, admin user, and
  service-API tokens.
- 🔐 HMAC signing with **HS256 / HS384 / HS512** (powered by [`jose`](https://github.com/panva/jose))
  or unsigned `alg=none` tokens.
- 🎲 Random secret generator (`crypto.getRandomValues`, base64url-encoded).
- ✏️ Live JSON payload editor with shape validation.
- 🚪 One-click "Open in inspector" — generated token flows directly into the
  workspace.

### Quality of life

- 🌑 Dark, Linear/Vercel-inspired UI with subtle glassmorphism and motion.
- ⌨️ **`⌘K` / `Ctrl+K`** to focus the editor.
- 🌐 Single-page app, lazy-loaded routes (`/`, `/generator`).
- ♿ Honors `prefers-reduced-motion`, full keyboard navigation, ARIA-labeled
  controls, focus-visible outlines.
- 📵 100 % local: no API calls, no telemetry, no third-party CDN for tokens.

## Tech stack

| Layer       | Choice                                                       |
| ----------- | ------------------------------------------------------------ |
| Framework   | Angular 20 (standalone components + signals + new control flow) |
| Language    | TypeScript (strict mode, no `any`, no implicit returns)      |
| Styling     | TailwindCSS v4 (CSS-first `@theme` tokens)                   |
| Testing     | Vitest + jsdom (`@analogjs/vite-plugin-angular`)             |
| Linting     | ESLint 9 (flat config) + `typescript-eslint` + Angular ESLint |
| Formatting  | Prettier                                                     |
| JWT crypto  | [`jose`](https://github.com/panva/jose)                      |

## Getting started

```bash
npm install
npm start            # http://localhost:4200
```

### Useful scripts

| Script               | Description                            |
| -------------------- | -------------------------------------- |
| `npm start`          | Dev server with HMR                    |
| `npm run build`      | Production build (`dist/jwtforge/`)    |
| `npm run watch`      | Incremental dev build                  |
| `npm test`           | Run Vitest suite (single run)          |
| `npm run test:watch` | Re-run tests on file changes           |
| `npm run lint`       | Lint TypeScript + HTML                 |
| `npm run lint:fix`   | Lint and apply auto-fixes              |
| `npm run format`     | Format with Prettier                   |
| `npm run format:check` | CI-friendly formatting check         |

## Architecture

```
src/
├── main.ts
├── styles.css                       # Tailwind v4 theme + utilities
├── test-setup.ts                    # Vitest + Angular testing bootstrap
└── app/
    ├── app.ts / app.config.ts / app.routes.ts
    ├── core/
    │   └── layout/top-nav.component.ts
    ├── shared/
    │   └── ui/                      # Presentational primitives
    │       ├── collapsible-section.component.ts
    │       ├── empty-panel.component.ts
    │       ├── icon-button.component.ts
    │       ├── json-viewer.component.ts
    │       ├── panel-header.component.ts
    │       └── toast-viewport.component.ts
    ├── features/
    │   ├── inspector/               # Decoder workspace
    │   │   ├── inspector-page.ts
    │   │   ├── decoded-view.component.ts
    │   │   ├── security-view.component.ts
    │   │   ├── timeline-view.component.ts
    │   │   ├── token-history.component.ts
    │   │   └── token-input.component.ts
    │   └── generator/
    │       └── generator-page.ts
    ├── models/jwt.ts                # Domain types
    ├── utils/                       # Pure helpers, fully unit-tested
    │   ├── base64url.ts
    │   ├── json-highlight.ts
    │   ├── jwt-generator.ts
    │   ├── jwt-parser.ts
    │   ├── jwt-presets.ts
    │   └── jwt-timeline.ts
    ├── validators/                  # Validation + security heuristics
    │   ├── jwt-validator.ts
    │   └── security-analyzer.ts
    └── services/                    # Stateful, Angular-aware
        ├── clock.service.ts
        ├── jwt-workspace.service.ts
        ├── local-storage.service.ts
        ├── toast.service.ts
        └── workspace-history.service.ts
```

**Principles:**

- Features depend on `shared`, `services`, `utils`, `validators`. The arrow never
  reverses.
- Path aliases (`@core`, `@shared`, `@features`, `@models`, `@utils`,
  `@validators`, `@services`) keep imports flat and refactor-safe.
- All pure logic (parsing, base64url, security heuristics, timeline maths) lives
  outside any Angular component, so it can be unit-tested without TestBed.
- State is signals-first: `JwtWorkspaceService` is the single source of truth and
  computeds derive everything else (token, warnings, timeline) with automatic
  invalidation.

## Testing

```bash
npm test
```

83 tests across 15 files cover:

- **Parsing** — happy paths plus adversarial input (null/undefined, leading dots,
  control characters, 5-segment tokens, oversized tokens, malformed base64,
  empty segments, unicode roundtrip).
- **Validation** — every `ValidationError` code is exercised.
- **Security heuristics** — `alg=none`, weak/unknown algorithms, missing
  exp/iss/aud, oversized payloads, suspicious privileged claims, inconsistent
  timestamps.
- **Timeline** — active/expired/pre-active/unknown phases, progress clamping,
  rejection of non-numeric timestamps.
- **Generator** — node-environment HMAC roundtrip; preset × algorithm matrix
  ensures the analyzer never throws on generator output.
- **State services** — defensive localStorage (corrupted JSON survives),
  history dedupe/cap/persistence, workspace signal wiring, clock ticking,
  toast lifecycle.

## Edge cases

The application gracefully handles, without ever crashing:

- Malformed JWTs (any segment).
- Invalid base64url, invalid JSON, header or payload that is not an object.
- Unknown or unsupported algorithms.
- Missing claims of every kind.
- Oversized payloads (>16 KB hard cap, >4 KB warning).
- Rapid input changes (signals + debounced history writes).
- Empty / whitespace-only input.
- Corrupted, partial, or quota-exceeded `localStorage`.
- Invalid or negative timestamps, `exp < iat`.
- Invalid unicode in token segments.

## Known limitations

- Signature **verification** is not yet implemented — JWTForge displays the
  raw signature bytes and trusts no one. Pasted tokens are shown as-is.
- Only HS\* algorithms can be **generated**. RS\* / ES\* / PS\* require
  certificate management which is out of scope for v1.

## Roadmap

- [ ] Signature verification with user-supplied keys (HS / RS / ES).
- [ ] JWK import + verification.
- [ ] Diff view across two tokens.
- [ ] Shareable read-only inspector links (URL hash fragment, never sent
      to a server).
- [ ] Command palette (⌘P).

## Privacy

JWTForge is a **client-only** tool. There is no backend, no analytics, no
network request that includes token data. Anything you paste lives only in
your browser tab (and, if you opt in by leaving it there, in `localStorage`
under the `jwtforge:` namespace).

## License

Released under the MIT license. See [`LICENSE`](LICENSE) for details.
