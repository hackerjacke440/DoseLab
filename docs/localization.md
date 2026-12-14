# Localization

French is the default. English and Arabic (right to left) are also available.

| | French | English | Arabic |
|---|---|---|---|
| Direction | Left to right | Left to right | Right to left |
| Digits | Western | Western | Western |
| Decimal mark in results | comma | point | comma |

- Input accepts a comma, a point and Arabic-Indic digits, and is read the same way in every language, so switching language never changes a result.
- Latin quantities inside Arabic text are isolated left to right (`src/ui/bidi.ts`).
- Dates use the locale's formatting.
- A missing English or Arabic key fails the type check.

**Status:** the wording has not been reviewed by a professional translator or a nursing instructor. Manual checks are listed in [LOCALIZATION_QA.md](LOCALIZATION_QA.md).
