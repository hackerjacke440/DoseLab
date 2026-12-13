# DoseLab 3.0 — MVP

Educational medication-calculation and nursing-learning app (PWA). French (default), English, Arabic (RTL).

**Created & Developed by Bilal Eljihani** — © 2026 Bilal Eljihani. All rights reserved.

It is **not** a medical device, a prescribing tool or clinical decision support. It never suggests a dose.

## Run

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev          # development server
npm test             # unit, reference-vector, property and localization tests
npm run typecheck
npm run build        # installable PWA in dist/
npm run preview      # serve the build
npm run build:single # one self-contained HTML file in dist-single/ (no install/offline cache)
npm run e2e          # browser checks (after build; needs: npm i -D playwright && npx playwright install chromium)
```

To publish, upload `dist/` to any static host with HTTPS. Installation and offline use need HTTPS (or localhost).

## Documents
- [Architecture](docs/architecture.md) · [Formulas](docs/formulas.md) · [Safety and privacy](docs/safety-privacy.md)
- [Localization](docs/localization.md) · [Testing](docs/testing.md) · [Release notes](docs/release-notes.md)
- [TODO](TODO.md) · [Contributing](CONTRIBUTING.md)
