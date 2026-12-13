# Contributing
1. Formulas live only in `src/engine`. Never compute in UI components.
2. A new calculator needs: fields and runner in `calculators.ts`, hand-worked vectors in `tests/reference-vectors.json`, strings and a formula sheet in fr/en/ar.
3. Never round before display. Never suggest or default a dose or drop factor.
4. `npm run typecheck && npm test && npm run build && npm run e2e` must pass. Do not delete a failing test to make the suite pass.
