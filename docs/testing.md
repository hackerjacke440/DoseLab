# Testing

## Commands

```bash
npm run typecheck
npm test
npm run build
npm run e2e
```

`npm run e2e` needs a build and Playwright: `npm install -D playwright && npx playwright install chromium`.

## Unit tests (77, in `tests/`)

| File | Covers |
|---|---|
| `engine.test.ts` | 30 hand-worked reference vectors (10 for Rule of Three), validation, warnings, precision, 4 property-based invariants (`fast-check`) |
| `localization.test.ts` | Matching keys and placeholders, untranslated text, unit labels, formula sheets, paths, exercises |
| `bidi.test.ts` | Left-to-right isolation of quantities and expressions in Arabic text |

## Browser checks (11, in `e2e/run.mjs`, phone width)

French default; language switching keeps inputs and result; translated validation; every calculator; formula sheets; practice feedback; assessment score; persistence; offline use; history deletion; no console errors.

## Not covered yet

Real Android and iPhone devices, screen readers, a WCAG 2.2 AA audit and review by a nursing instructor.
