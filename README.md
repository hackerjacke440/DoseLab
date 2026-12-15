<div align="center">

<img src="public/icon.svg" alt="DoseLab logo" width="96" />

# DoseLab 3.0

**Learn medication calculations step by step, not just get an answer.**

A trilingual, offline-capable learning app for nursing and healthcare students.

[**▶ Try the live demo**](https://hackerjacke440.github.io/DoseLab/) · [Release notes](docs/release-notes.md) · [Contribute](CONTRIBUTING.md)

![Version](https://img.shields.io/badge/version-3.1.0-0b5f66)
![Languages](https://img.shields.io/badge/languages-FR%20%7C%20EN%20%7C%20AR-0b5f66)
![PWA](https://img.shields.io/badge/PWA-offline%20ready-0b5f66)
![Use](https://img.shields.io/badge/use-educational%20only-b45309)

</div>

> [!WARNING]
> DoseLab is for **education only**. It is not a medical device, a prescribing tool or clinical decision support, and it never suggests a dose. Never use it with real patients in place of prescriptions, institutional protocols and independent verification.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/fr-home.png" alt="Home screen in French" width="260" /></td>
    <td align="center"><img src="docs/screenshots/en-result-dark.png" alt="Worked result in English, dark theme" width="260" /></td>
    <td align="center"><img src="docs/screenshots/ar-result.png" alt="Worked result in Arabic, right to left" width="260" /></td>
  </tr>
  <tr>
    <td align="center">Français · Home</td>
    <td align="center">English · Dark theme</td>
    <td align="center">العربية · RTL</td>
  </tr>
</table>

<div align="center">
  <img src="docs/demo.gif" alt="A Rule of Three calculation in DoseLab, then the same result in French and Arabic" width="280" />
  <br /><sub>One calculation, shown with its full working, then switched to French and Arabic (right to left).</sub>
</div>

## Why DoseLab

- **Shows the working.** Each result lists the entered values, the formula, unit conversions and every step.
- **Refuses bad input.** Missing, zero, negative or incompatible values get an explanation instead of a number.
- **Flags traps.** Warnings cover a possible thousands separator, exceeded syringe capacity, very small volumes and drop rounding.
- **Works offline** after the first visit, and installs like an app.
- **Private by design.** No account, server or analytics. History stays in your browser and can be deleted.

## 11 calculators

| Calculator | Core formula |
|---|---|
| Dose to volume | `V = (Qp ÷ Qd) × Vd` |
| Rule of Three | `X = (B × C) ÷ A` |
| Volume from concentration | `V = Q ÷ C` |
| Concentration | `C = Q ÷ V` |
| Dilution | `C1 × V1 = C2 × V2` |
| Reconstitution | `C = Qtot ÷ Vfinal`, `V = Qc ÷ C` |
| Infusion rate (mL/h) | `D = V ÷ T` |
| Drops per minute | `N = (V × F) ÷ T` |
| Infusion duration | `T = V ÷ D` |
| Weight-based (mg/kg, IU/kg) | `Q = d × P`, `q = Q ÷ n` |
| Unit conversion | `y = x × k` |

## Learn and practise

- **Formula library:** variables, units, when to use each formula, a worked example and common mistakes.
- **18 exercises** with immediate feedback, split into student and professional levels.
- **Assessment mode** with a score at the end.
- **Specialty paths:** general, IBO, emergency, ICU, paediatric and oncology.

## Quick start

Requires **Node.js 22.12+** and npm.

```bash
git clone https://github.com/hackerjacke440/DoseLab.git
cd DoseLab
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Unit, reference-vector, property and localization tests |
| `npm run typecheck` | TypeScript checks |
| `npm run build` | Production PWA in `dist/` |
| `npm run preview` | Serve the production build |
| `npm run build:single` | One self-contained HTML file in `dist-single/` (no install or offline cache) |
| `npm run e2e` | Browser checks (see below) |

Browser checks need a build and Playwright:

```bash
npm install -D playwright
npx playwright install chromium
npm run build && npm run e2e
```

## Quality

- **Decimal arithmetic** with `decimal.js`, avoiding binary floating-point surprises.
- **Hand-worked reference vectors** and **property-based tests** (`fast-check`) on the calculation engine.
- **Type-checked translations:** a missing English or Arabic key fails the type check.
- **Browser checks** for language switching, right-to-left layout, offline use and phone-width overflow.

## Under the hood

```mermaid
flowchart LR
  UI["src/ui<br/>React interface"] --> Engine["src/engine<br/>parsing, units, decimal maths"]
  Engine --> Safety["src/safety<br/>educational warnings"]
  UI --> I18n["src/i18n<br/>FR · EN · AR"]
  UI --> Content["src/content<br/>formulas, exercises, paths"]
```

**Stack:** React 19 · TypeScript · Vite 8 · decimal.js · Vitest · PWA · Capacitor (Android)

## Deploy

Run `npm run build` and upload `dist/` to any static host with HTTPS. Installation and offline use need HTTPS (or localhost).

A signed Android APK can be built with the manual [**Build Android APK**](.github/workflows/android-apk.yml) GitHub Actions workflow, using your own signing key stored in repository secrets.

## Roadmap

Before students rely on DoseLab:

- [ ] Review of formulas, exercises and specialty notes by a nursing instructor
- [ ] Arabic, French and English review by qualified readers
- [ ] Testing on real Android and iPhone devices
- [ ] Screen-reader pass and WCAG 2.2 AA audit

Planned features:

- [ ] Percentage concentrations and body surface area (BSA)
- [ ] Syringe and infusion-pump simulations
- [ ] Larger question bank and step-by-step exercises
- [ ] Clinical case studies and high-alert scenarios

Full list in [TODO.md](TODO.md).

## Documentation

[Architecture](docs/architecture.md) · [Formulas](docs/formulas.md) · [Safety and privacy](docs/safety-privacy.md) · [Localization](docs/localization.md) · [Testing](docs/testing.md) · [Release notes](docs/release-notes.md) · [Contributing](CONTRIBUTING.md)

## Feedback and contributions

DoseLab is built for students and educators, so real feedback matters most. You can:

- **Report a wrong formula, unclear step or translation problem** by opening an [issue](https://github.com/hackerjacke440/DoseLab/issues).
- **Suggest an exercise or a specialty note** (nursing instructors and students especially welcome).
- **Review Arabic, French or English wording**, which is the top item on the roadmap.
- **Send a pull request.** Start with [CONTRIBUTING.md](CONTRIBUTING.md), and if DoseLab helps you, a ⭐ helps others find it.

## Author

**Created and developed by Bilal Eljihani**, Operating Room Nursing student, Rabat, Morocco · [@hackerjacke440](https://github.com/hackerjacke440)

© 2026 Bilal Eljihani. All rights reserved.
