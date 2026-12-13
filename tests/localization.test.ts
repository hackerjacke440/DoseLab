import { describe, it, expect } from 'vitest';
import { fr } from '../src/i18n/fr';
import { en } from '../src/i18n/en';
import { ar } from '../src/i18n/ar';
import { FORMULAS } from '../src/content/formulas';
import { EXERCISES, tolerance } from '../src/content/exercises';
import { PATHS } from '../src/content/paths';
import { calculate } from '../src/engine/calculators';
import { CALC_IDS } from '../src/engine/types';
import { UNITS } from '../src/engine/units';
import { D } from '../src/engine/decimal';

type Tree = { [k: string]: string | Tree };
const flat = (t: Tree, prefix = ''): [string, string][] => Object.entries(t).flatMap(([k, v]) => (typeof v === 'string' ? [[prefix + k, v] as [string, string]] : flat(v, `${prefix}${k}.`)));
const F = flat(fr as unknown as Tree), E = flat(en as unknown as Tree), A = flat(ar as unknown as Tree);
const arabic = /[؀-ۿ]/;
const symbolOnly = (k: string) => k.startsWith('unit.') || k === 'output.x';

describe('translation coverage', () => {
  it('has the same keys and no empty strings', () => {
    for (const other of [E, A]) expect(other.map(([k]) => k)).toEqual(F.map(([k]) => k));
    expect([...F, ...E, ...A].filter(([, v]) => !v.trim())).toEqual([]);
  });
  it('keeps the same placeholders', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    F.forEach(([k, v], i) => { expect(holes(E[i][1]), k).toBe(holes(v)); expect(holes(A[i][1]), k).toBe(holes(v)); });
  });
  it('has no untranslated Arabic strings', () => expect(A.filter(([k, v]) => !symbolOnly(k) && !arabic.test(v) && !/^[CV\d\s×=]+$/.test(v))).toEqual([]));
  it('has no Arabic or French accents leaking into English', () => expect(E.filter(([, v]) => /[؀-ۿéèàçêù]/.test(v))).toEqual([]));
  it('labels every unit', () => expect(Object.keys(fr.unit)).toEqual(Object.keys(UNITS)));
  it('has a complete formula sheet per calculator and language', () => {
    for (const id of CALC_IDS) for (const lang of ['fr', 'en', 'ar'] as const) {
      const fields = Object.values(FORMULAS[id][lang]);
      expect(fields).toHaveLength(6);
      fields.forEach((v) => { expect(v.length).toBeGreaterThan(5); if (lang === 'ar') expect(v).toMatch(arabic); });
    }
  });
  it('translates paths', () => PATHS.forEach((p) => { expect(p.title.ar).toMatch(arabic); expect(p.note.ar).toMatch(arabic); }));
});

describe('exercise answer keys', () => {
  it('has unique ids and translated prompts', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    EXERCISES.forEach((e) => { expect(e.prompt.ar).toMatch(arabic); expect(e.prompt.en).not.toBe(e.prompt.fr); });
  });
  // Second, independent check of the hand-written keys against the engine.
  const cases: Record<string, [Parameters<typeof calculate>[0], Record<string, string>, number?]> = {
    u1: ['conversion', { value: '0.25', valueUnit: 'g', target: 'mg' }],
    u2: ['conversion', { value: '1.5', valueUnit: 'L', target: 'mL' }],
    u3: ['conversion', { value: '2.5', valueUnit: 'h', target: 'min' }],
    r1: ['ruleOfThree', { a: '100', b: '2', c: '200', confirm: 'yes' }],
    r2: ['ruleOfThree', { a: '40', b: '1', c: '60', confirm: 'yes' }],
    d1: ['dose', { prescribed: '750', available: '1', availableUnit: 'g', availableVolume: '10' }],
    k1: ['concentration', { quantity: '500', totalVolume: '250' }],
    l1: ['dilution', { unknown: 'v1', c1: '10', c2: '2', v2: '25' }],
    f1: ['flowRate', { totalVolume: '500', time: '6' }],
    g1: ['drops', { totalVolume: '1000', time: '10', dropFactor: '20' }],
    t1: ['duration', { totalVolume: '480', rate: '80' }],
    m1: ['weight', { dosePerKg: '20', patientWeight: '15', dosesPerDay: '3' }, 1],
    s1: ['reconstitution', { vialQuantity: '2', solventVolume: '7', finalVolume: '8', targetQuantity: '750' }],
    s2: ['volume', { quantity: '40', concentration: '4' }],
  };
  it.each(EXERCISES.filter((e) => e.kind === 'number'))('$id', (e) => {
    if (e.kind !== 'number') return;
    const [id, values, output = 0] = cases[e.id];
    const r = calculate(id, values);
    if (r.status !== 'valid') throw new Error(JSON.stringify(r));
    expect(r.outputs[output].value.minus(new D(e.answer)).abs().lte(new D(tolerance(e.answer)).plus('1e-9'))).toBe(true);
  });
});
