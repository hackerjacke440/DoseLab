import { D, type Dec } from './decimal';
export type ParseError = 'required' | 'notNumber' | 'negative' | 'zero' | 'tooLarge';
export type Parsed = { ok: true; value: Dec; ambiguous: boolean } | { ok: false; error: ParseError };

const toAsciiDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0)).replace(/٫/g, '.');

/**
 * Reading is identical in every interface language, so switching language never changes a result.
 * Both "," and "." are decimal separators. Thousands separators are refused.
 */
export function parseQuantity(raw: string | undefined): Parsed {
  const text = toAsciiDigits((raw ?? '').trim());
  if (!text) return { ok: false, error: 'required' };
  if (/^-\s*\d/.test(text)) return { ok: false, error: 'negative' };
  if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(text)) return { ok: false, error: 'notNumber' };
  const value = new D(text.replace(',', '.'));
  if (value.isZero()) return { ok: false, error: 'zero' };
  if (value.gt('1e12') || value.lt('1e-12')) return { ok: false, error: 'tooLarge' };
  // "1.000" / "1,000" could be meant as one thousand: flag it.
  return { ok: true, value, ambiguous: /^[1-9]\d{0,2}[.,]\d{3}$/.test(text) };
}
