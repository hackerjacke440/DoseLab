import { createContext, useContext } from 'react';
import { fr, type Messages } from '../i18n/fr';
import { en } from '../i18n/en';
import { ar } from '../i18n/ar';
import { formatNumber, type Lang } from '../engine/format';
import type { Part } from '../engine/types';
import type { Unit } from '../engine/units';
import { isolate, isolateAll } from './bidi';

export const MESSAGES: Record<Lang, Messages> = { fr, en, ar: isolateAll(ar) };
export const LangContext = createContext<Lang>('fr');
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

export function useI18n() {
  const lang = useContext(LangContext);
  const t = MESSAGES[lang];
  const unit = (u: Unit) => t.unit[u];
  /** Localizes unit codes inside an engine expression. */
  const expression = (parts: Part[]) =>
    parts.map((p) => (typeof p === 'string'
      ? p.replace(/drops\/min|drops\/mL|\bmcg\b|\bmcL\b|\bIU\b/g, (m) => t.unit[m as Unit])
      : formatNumber(p, lang))).join('');
  /** For educational content that is not part of the message catalogue. */
  const text = (s: string) => (lang === 'ar' ? isolate(s) : s);
  return { lang, t, unit, expression, text };
}
