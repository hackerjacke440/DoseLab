# Architecture

DoseLab is a client-only React app. All calculation happens in the browser.

```mermaid
flowchart LR
  Input["Form values (text)"] --> Parse["parse.ts<br/>read numbers"]
  Parse --> Calc["calculators.ts<br/>units, checks, decimal maths"]
  Calc --> Warn["safety/warnings.ts"]
  Warn --> UI["ui/<br/>format and translate"]
```

| Folder | Role |
|---|---|
| `src/engine` | decimal.js arithmetic, units, parsing, validation, the 11 calculators, number formatting |
| `src/safety` | Educational warnings, separate from the mathematics |
| `src/i18n` | Message catalogues; `en` and `ar` are typed against `fr`, so a missing key fails the type check |
| `src/content` | Formula sheets, exercises, specialty paths |
| `src/ui` | React interface, local storage, bidirectional-text handling |

## Design rules

- Calculations live only in `src/engine`, never in UI components.
- The engine returns language-neutral steps; numbers stay `Decimal` until the UI formats them.
- Nothing is rounded before display.

## Choices that differ from the V3 specification

| Used | Instead of | Note |
|---|---|---|
| Vite + React | a server framework | No server is needed |
| Plain CSS with logical properties | Tailwind / shadcn | |
| localStorage | Dexie | |
| React state | Zustand | |
| Hand-written validator | Zod | |
| One package | a monorepo | |

Exact dependency versions are in `package.json` and `package-lock.json`.
