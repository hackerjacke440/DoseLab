# Architecture
| Folder | Role |
|---|---|
| src/engine | decimal.js arithmetic, units, parsing, validation, the 11 calculators, number formatting |
| src/safety | educational warnings, separate from the mathematics |
| src/i18n | message catalogues; `en` and `ar` are typed against `fr`, so a missing key fails the type check |
| src/content | formula sheets, exercises, specialty paths |
| src/ui | React interface, local storage, bidirectional-text handling |

Choices that differ from the specification's suggestions: Vite + React (no server is needed), plain CSS with logical properties instead of Tailwind/shadcn, localStorage instead of Dexie, React state instead of Zustand, a hand-written validator instead of Zod, one package instead of a monorepo. Exact dependency versions are in `package.json` and `package-lock.json`.
