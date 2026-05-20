<div align="center">

# 🔐 JWTForge

**A modern JWT inspector, decoder, and security analyzer that runs entirely in your browser.**

[![Angular](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-22c55e)](#license)

</div>

---

## Overview

**JWTForge** is a premium developer tool for inspecting, decoding, validating, and analyzing
JSON Web Tokens. Every operation is performed locally in the browser — **no token ever
leaves your machine**.

It is built for engineers who routinely debug authentication flows and want a focused,
keyboard-friendly workspace that surfaces the right information at the right time.

## Features

- 🧩 **Decode** — Header, payload, and signature views with syntax-highlighted JSON.
- ⏱️ **Lifetime analysis** — `iat`, `nbf`, `exp` with relative humanized timestamps.
- 🛡️ **Security heuristics** — Detects `alg=none`, weak algorithms, missing claims, and oversized payloads.
- 🧪 **Mock token generator** — Build sample JWTs with preset payloads.
- 💾 **Local persistence** — Recent tokens and preferences live in `localStorage`.
- 🌑 **Premium dark UI** — Built with TailwindCSS and Angular signals.

## Tech stack

| Layer       | Choice                                                       |
| ----------- | ------------------------------------------------------------ |
| Framework   | Angular 20 (standalone components + signals)                 |
| Language    | TypeScript (strict mode, no `any`)                           |
| Styling     | TailwindCSS v4 (CSS-first theme)                             |
| Testing     | Vitest + jsdom (`@analogjs/vitest-angular`)                  |
| Linting     | ESLint 9 (flat config) + Angular ESLint                      |
| Formatting  | Prettier                                                     |
| JWT libs    | `jose`, `date-fns`                                           |

## Getting started

```bash
npm install
npm start            # http://localhost:4200
```

### Useful scripts

| Script               | Description                  |
| -------------------- | ---------------------------- |
| `npm start`          | Dev server with HMR          |
| `npm run build`      | Production build             |
| `npm test`           | Run Vitest test suite        |
| `npm run test:watch` | Re-run tests on file changes |
| `npm run lint`       | Lint TypeScript + HTML       |
| `npm run format`     | Format with Prettier         |

## Architecture

```
src/
└── app/
    ├── core/         # Layout shell, providers, app-wide concerns
    ├── shared/       # Reusable presentational UI primitives
    ├── features/     # Vertical feature slices (inspector, generator…)
    ├── models/       # TypeScript domain models
    ├── utils/        # Pure functions (parsing, formatting)
    ├── validators/   # JWT validation engine + security analyzers
    └── services/     # Injectable stateful services
```

The app is organized as feature slices that depend on `shared/` and `core/`. Pure logic
lives in `utils/` and `validators/` so it can be unit-tested without instantiating any
Angular component.

## Privacy

JWTForge is a **client-only** tool. It does not have a backend, makes no network
requests with token data, and ships with no analytics. Tokens you paste never leave
your browser.

## Roadmap

- Signature verification with user-supplied keys (HS / RS / ES)
- JWK import + verification
- Token diff view
- Shareable read-only inspector links (hash-fragment only)

## License

Released under the MIT license.
