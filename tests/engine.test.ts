import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { calculate } from '../src/engine/calculators';
import { parseQuantity } from '../src/engine/parse';
import { formatNumber, formatExact } from '../src/engine/format';
import { D } from '../src/engine/decimal';
import type { CalcId, Values } from '../src/engine/types';
import vectors from './reference-vectors.json';

const ok = (id: CalcId, v: Values) => {
  const r = calculate(id, v);
  if (r.status !== 'valid') throw new Error(JSON.stringify(r.errors));
  return r;
};
const codes = (id: CalcId, v: Values) => { const r = calculate(id, v); return r.status === 'valid' ? [] : r.errors.map((e) => e.code); };

describe('reference vectors (answers worked by hand)', () => {
  it.each(vectors)('$name', ({ id, values, expected }) => {
    const r = ok(id as CalcId, values as unknown as Values);
    expect(r.outputs[0].unit).toBe(expected.unit);
    const want = new D(expected.value);
    // Recurring decimals are written to 12 places in the file.
    expect(r.outputs[0].value.minus(want).abs().lt('1e-11')).toBe(true);
  });
});

describe('validation', () => {
  it('reports missing fields as incomplete', () => expect(calculate('dose', {}).status).toBe('incomplete'));
  it('refuses zero, negative and text', () => {
    expect(codes('volume', { quantity: '5', concentration: '0' })).toEqual(['zero']);
    expect(codes('volume', { quantity: '-5', concentration: '1' })).toEqual(['negative']);
    expect(codes('volume', { quantity: '1 000', concentration: '1' })).toEqual(['notNumber']);
    expect(codes('volume', { quantity: '1e3', concentration: '1' })).toEqual(['notNumber']);
    expect(codes('volume', { quantity: '1,000.5', concentration: '1' })).toEqual(['notNumber']);
  });
  it('refuses incompatible units', () => {
    expect(codes('dose', { prescribed: '5', prescribedUnit: 'IU', available: '10', availableVolume: '1' })).toEqual(['unitMismatch']);
    expect(codes('conversion', { value: '5', target: 'mL' })).toEqual(['unitMismatch']);
    expect(codes('ruleOfThree', { a: '1', b: '2', c: '3', cUnit: 'mL', confirm: 'yes' })).toEqual(['unitMismatch']);
    expect(codes('volume', { quantity: '5', concentration: '1', concentrationUnit: 'IU/mL' })).toEqual(['unitMismatch']);
  });
  it('requires the proportional relationship to be confirmed', () => expect(codes('ruleOfThree', { a: '1', b: '2', c: '3' })).toEqual(['notConfirmed']));
  it('refuses a dilution that would concentrate', () => expect(codes('dilution', { unknown: 'v1', c1: '1', c2: '2', v2: '10' })).toEqual(['cannotConcentrate']));
  it('never assumes final volume equals solvent volume', () => expect(codes('reconstitution', { vialQuantity: '1', solventVolume: '10', targetQuantity: '250' })).toEqual(['needOneOf']));
  it('rejects inconsistent reconstitution data', () => expect(codes('reconstitution', { vialQuantity: '1', solventVolume: '9', finalVolume: '10', finalConcentration: '200', targetQuantity: '250' })).toEqual(['inconsistent']));
  it('rejects a final volume below the solvent volume', () => expect(codes('reconstitution', { vialQuantity: '1', solventVolume: '10', finalVolume: '9', targetQuantity: '250' })).toEqual(['finalBelowSolvent']));
});

describe('precision, parsing and display', () => {
  it('has no binary floating-point drift', () => expect(ok('ruleOfThree', { a: '1', b: '0,1', c: '3', confirm: 'yes' }).outputs[0].value.toString()).toBe('0.3'));
  it('keeps a recurring decimal unrounded internally', () => {
    const v = ok('ruleOfThree', { a: '3', b: '1', c: '1', confirm: 'yes' }).outputs[0].value;
    expect(formatNumber(v, 'en')).toBe('≈ 0.333');
    expect(formatExact(v, 'fr')).toBe('0,33333333333333333333…');
  });
  it('never shows a tiny value as zero', () => expect(formatNumber(new D('0.000012345'), 'en')).toBe('≈ 0.0000123'));
  it('reads comma, period and Arabic digits alike', () => {
    for (const s of ['2,5', '2.5', '٢٫٥']) { const p = parseQuantity(s); expect(p.ok && p.value.toString()).toBe('2.5'); }
  });
  it('flags a possible thousands separator', () => expect(ok('volume', { quantity: '1,000', concentration: '1' }).warnings).toContain('ambiguous'));
  it('warns when the syringe capacity is exceeded', () => expect(ok('dose', { prescribed: '600', available: '500', availableVolume: '5', capacity: '5' }).warnings).toContain('capacity'));
});

const positive = fc.integer({ min: 1, max: 1_000_000 }).map((n) => new D(n).div(1000).toString());
describe('invariants', () => {
  it('rule of three satisfies the cross product', () => fc.assert(fc.property(positive, positive, positive, (a, b, c) => {
    const x = ok('ruleOfThree', { a, b, c, confirm: 'yes' }).outputs[0].value;
    expect(x.times(a).minus(new D(b).times(c)).abs().lt('1e-20')).toBe(true);
  })));
  it('rule of three and dose calculator agree', () => fc.assert(fc.property(positive, positive, positive, (avail, vol, p) => {
    const x = ok('ruleOfThree', { a: avail, b: vol, c: p, confirm: 'yes' }).outputs[0].value;
    const y = ok('dose', { prescribed: p, available: avail, availableVolume: vol }).outputs[0].value;
    expect(x.minus(y).abs().lt('1e-20')).toBe(true);
  })));
  it('unit conversion is reversible', () => fc.assert(fc.property(positive, fc.constantFrom(['g', 'mcg'], ['L', 'mcL'], ['h', 's']), (value, [from, to]) => {
    const there = ok('conversion', { value, valueUnit: from, target: to }).outputs[0].value;
    const back = ok('conversion', { value: there.toFixed(), valueUnit: to, target: from }).outputs[0].value;
    expect(back.minus(value).abs().lt('1e-20')).toBe(true);
  })));
  it('flow rate × duration returns the volume', () => fc.assert(fc.property(positive, positive, (volume, hours) => {
    const rate = ok('flowRate', { totalVolume: volume, time: hours }).outputs[0].value;
    expect(rate.times(hours).minus(volume).abs().lt('1e-20')).toBe(true);
  })));
});
