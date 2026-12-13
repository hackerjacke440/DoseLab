import { D, type Dec } from './decimal';
export type Lang = 'fr' | 'en' | 'ar';
/** Western digits in all three languages (usual in Morocco); only the separators change. */
const SEP = { fr: { dec: ',', group: ' ' }, en: { dec: '.', group: ',' }, ar: { dec: ',', group: ' ' } } as const;

/** Display rule: at most 3 decimal places (half-up); values below 1 keep at least 3 significant digits. */
export function roundForDisplay(value: Dec): { text: string; rounded: boolean } {
  const abs = value.abs();
  const places = abs.isZero() || abs.gte('0.1') ? 3 : Math.max(3, 2 - abs.e);
  const r = value.toDecimalPlaces(places, D.ROUND_HALF_UP);
  return { text: r.toFixed(), rounded: !r.eq(value) };
}
export function localize(plain: string, lang: Lang): string {
  const [int, frac] = plain.split('.');
  // Four-digit numbers are not grouped, so "1000" is never read as a decimal.
  const grouped = int.replace(/^(-?)(\d{5,})$/, (_, s, n) => s + n.replace(/\B(?=(\d{3})+(?!\d))/g, SEP[lang].group));
  return frac === undefined ? grouped : grouped + SEP[lang].dec + frac;
}
export function formatNumber(value: Dec, lang: Lang): string {
  const { text, rounded } = roundForDisplay(value);
  return (rounded ? '≈ ' : '') + localize(text, lang);
}
/** Full internal value, cut to 20 significant digits for reading. */
export function formatExact(value: Dec, lang: Lang): string {
  const cut = value.toSignificantDigits(20, D.ROUND_DOWN);
  return localize(cut.toFixed(), lang) + (cut.eq(value) && value.sd() < 40 ? '' : '…');
}
