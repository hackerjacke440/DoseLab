import { D, type Dec } from './decimal';
import { dimOf, factorOf, unitsOf, type Unit } from './units';
import { parseQuantity } from './parse';
import { safetyWarnings } from '../safety/warnings';
import type { CalcId, Computation, FieldError, FieldSpec, Outcome, Part, Quantity, Step, Values } from './types';

const num = (key: string, unit: Unit, dims = [dimOf(unit)], optional = false): FieldSpec => ({ key, kind: 'number', unit, dims, optional });
const AMOUNT = ['mass', 'activity'] as const;
const CONC = ['concMass', 'concActivity'] as const;

export const FIELDS: Record<CalcId, FieldSpec[]> = {
  dose: [num('prescribed', 'mg', [...AMOUNT]), num('available', 'mg', [...AMOUNT]), num('availableVolume', 'mL'), num('capacity', 'mL', ['volume'], true)],
  ruleOfThree: [
    num('a', 'mg', ['mass', 'activity', 'volume', 'time']), num('b', 'mL', ['mass', 'activity', 'volume', 'time']),
    num('c', 'mg', ['mass', 'activity', 'volume', 'time']), { key: 'confirm', kind: 'confirm' },
  ],
  volume: [num('quantity', 'mg', [...AMOUNT]), num('concentration', 'mg/mL', [...CONC])],
  concentration: [num('quantity', 'mg', [...AMOUNT]), num('totalVolume', 'mL'), { key: 'outMass', kind: 'choice', options: ['mg/mL', 'mcg/mL', 'g/L', 'mg/L', 'g/mL'] }],
  dilution: [
    { key: 'unknown', kind: 'choice', options: ['v1', 'c1', 'c2', 'v2'] },
    num('c1', 'mg/mL', [...CONC]), num('v1', 'mL'), num('c2', 'mg/mL', [...CONC]), num('v2', 'mL'),
  ],
  reconstitution: [
    num('vialQuantity', 'g', [...AMOUNT]), num('solventVolume', 'mL'), num('finalVolume', 'mL', ['volume'], true),
    num('finalConcentration', 'mg/mL', [...CONC], true), num('targetQuantity', 'mg', [...AMOUNT]),
  ],
  flowRate: [num('totalVolume', 'mL'), num('time', 'h')],
  drops: [num('totalVolume', 'mL'), num('time', 'h'), num('dropFactor', 'drops/mL')],
  duration: [num('totalVolume', 'mL'), num('rate', 'mL/h')],
  weight: [num('dosePerKg', 'mg/kg', ['perKgMass', 'perKgActivity']), num('patientWeight', 'kg'), num('dosesPerDay', '×', ['count'], true)],
  conversion: [
    num('value', 'mg', ['mass', 'activity', 'volume', 'time']),
    { key: 'target', kind: 'choice', options: unitsOf('mass', 'activity', 'volume', 'time') },
  ],
};

/** Fields hidden from the form (and ignored) for the current values. */
export const hiddenFields = (id: CalcId, v: Values): string[] => (id === 'dilution' ? [v.unknown || 'v1'] : []);

type Q = Record<string, Quantity | undefined>;
class Invalid extends Error { constructor(public errors: FieldError[]) { super('invalid'); } }
const fail = (field: string, code: FieldError['code']): never => { throw new Invalid([{ field, code }]); };

const base = (q: Quantity): Dec => q.value.times(factorOf(q.unit));
const same = (a: Quantity, b: Quantity, field: string) => { if (dimOf(a.unit) !== dimOf(b.unit)) fail(field, 'unitMismatch'); };
/** A concentration and an amount must both be mass, or both be IU. */
const matchConc = (amount: Quantity, conc: Quantity, field: string) => {
  if ((dimOf(amount.unit) === 'mass') !== (dimOf(conc.unit) === 'concMass')) fail(field, 'unitMismatch');
};
const show = (q: Quantity): Part[] => [q.value, ` ${q.unit}`];
/** Explicit conversion step, only when the unit differs from the target. */
function convert(steps: Step[], q: Quantity, to: Unit): Dec {
  if (q.unit === to) return q.value;
  const value = q.value.times(factorOf(q.unit)).div(factorOf(to));
  steps.push({ label: 'convert', parts: [...show(q), ' = ', value, ` ${to}`] });
  return value;
}
const amountBase = (u: Unit): Unit => (dimOf(u) === 'mass' || dimOf(u) === 'concMass' ? 'mg' : 'IU');
const concBase = (u: Unit): Unit => (dimOf(u) === 'mass' || dimOf(u) === 'concMass' ? 'mg/mL' : 'IU/mL');
const done = (formula: string, steps: Step[], outputs: Quantity[]): Computation => ({
  formula,
  steps: [{ label: 'formula', parts: [formula] }, ...steps, ...outputs.map((o): Step => ({ label: 'result', parts: [`${o.key === 'x' ? 'X = ' : ''}`, ...show(o)] }))],
  outputs,
});
const sub = (...parts: Part[]): Step => ({ label: 'substitute', parts });
const out = (key: string, value: Dec, unit: Unit): Quantity => ({ key, value, unit });

const RUN: Record<CalcId, (q: Q, v: Values) => Computation> = {
  dose(q) {
    const { prescribed: p, available: a, availableVolume: vol } = q as Record<string, Quantity>;
    same(p, a, 'available');
    const s: Step[] = [];
    const to = amountBase(p.unit);
    const pv = convert(s, p, to), av = convert(s, a, to), v = convert(s, vol, 'mL');
    const result = pv.times(v).div(av);
    s.push(sub('(', pv, ` ${to} ÷ `, av, ` ${to}) × `, v, ' mL'));
    return done('V = (Qp ÷ Qd) × Vd', s, [out('volume', result, 'mL')]);
  },
  ruleOfThree(q) {
    const { a, b, c } = q as Record<string, Quantity>;
    same(a, c, 'c');
    const s: Step[] = [];
    const cv = convert(s, c, a.unit);
    const x = b.value.times(cv).div(a.value);
    s.push(sub(...show(a), ' → ', ...show(b)), sub(cv, ` ${a.unit} → X ${b.unit}`));
    s.push({ label: 'compute', parts: [a.value, ' × X = ', b.value, ' × ', cv] });
    s.push({ label: 'compute', parts: ['X = (', b.value, ' × ', cv, ') ÷ ', a.value] });
    s.push({ label: 'check', parts: [a.value, ' × ', x, ' = ', a.value.times(x), '  |  ', b.value, ' × ', cv, ' = ', b.value.times(cv)] });
    return done('A / B = C / X  →  X = (B × C) / A', s, [out('x', x, b.unit)]);
  },
  volume(q) {
    const { quantity: m, concentration: k } = q as Record<string, Quantity>;
    matchConc(m, k, 'concentration');
    const s: Step[] = [];
    const mv = convert(s, m, amountBase(m.unit)), kv = convert(s, k, concBase(k.unit));
    s.push(sub(mv, ` ${amountBase(m.unit)} ÷ `, kv, ` ${concBase(k.unit)}`));
    return done('V = Q ÷ C', s, [out('volume', mv.div(kv), 'mL')]);
  },
  concentration(q, v) {
    const { quantity: m, totalVolume: vol } = q as Record<string, Quantity>;
    const target = (dimOf(m.unit) === 'activity' ? 'IU/mL' : v.outMass || 'mg/mL') as Unit;
    const s: Step[] = [];
    const mv = convert(s, m, amountBase(m.unit)), vv = convert(s, vol, 'mL');
    const inBase = mv.div(vv);
    s.push(sub(mv, ` ${amountBase(m.unit)} ÷ `, vv, ' mL = ', inBase, ` ${concBase(m.unit)}`));
    const result = mv.div(vv.times(factorOf(target)));
    return done('C = Q ÷ V', s, [out('concentration', result, target)]);
  },
  dilution(q, v) {
    const unknown = (v.unknown || 'v1') as 'c1' | 'v1' | 'c2' | 'v2';
    const { c1, v1, c2, v2 } = q;
    const concs = [c1, c2].filter(Boolean) as Quantity[];
    if (concs.length === 2) same(concs[0], concs[1], 'c2');
    const s: Step[] = [];
    const cUnit = concs[0].unit, vUnit = (v1 ?? v2)!.unit;
    const val: Record<string, Dec> = {};
    for (const [k, x] of Object.entries({ c1, v1, c2, v2 })) if (x) val[k] = convert(s, x, k[0] === 'c' ? cUnit : vUnit);
    const pairs = { v1: ['c2', 'v2', 'c1'], c1: ['c2', 'v2', 'v1'], c2: ['c1', 'v1', 'v2'], v2: ['c1', 'v1', 'c2'] } as const;
    const [m, n, d] = pairs[unknown];
    val[unknown] = val[m].times(val[n]).div(val[d]);
    // Compare as cross-products / given values so a recurring quotient cannot cause a false refusal.
    if (val.c2.gt(val.c1)) fail(unknown === 'c1' || unknown === 'c2' ? 'v2' : 'c2', 'cannotConcentrate');
    if (val.v2.lt(val.v1)) fail(unknown === 'v1' || unknown === 'v2' ? 'c2' : 'v2', 'cannotConcentrate');
    s.push(sub(`${unknown.toUpperCase()} = (`, val[m], ' × ', val[n], ') ÷ ', val[d]));
    const outUnit = unknown[0] === 'c' ? cUnit : vUnit;
    const diluent = val.v2.minus(val.v1);
    s.push({ label: 'compute', parts: ['V2 − V1 = ', val.v2, ' − ', val.v1, ' = ', diluent, ` ${vUnit}`] });
    return done('C1 × V1 = C2 × V2', s, [out(unknown, val[unknown], outUnit), out('diluent', diluent, vUnit)]);
  },
  reconstitution(q) {
    const { vialQuantity: m, solventVolume: sv, finalVolume: fv, finalConcentration: fc, targetQuantity: t } = q;
    if (!fv && !fc) fail('finalVolume', 'needOneOf');
    same(m!, t!, 'targetQuantity');
    if (base(t!).gt(base(m!))) fail('targetQuantity', 'targetAboveStock');
    const s: Step[] = [];
    const to = amountBase(m!.unit), cu = concBase(m!.unit);
    const mv = convert(s, m!, to), tv = convert(s, t!, to);
    let conc: Dec | undefined, num = mv, den = new D(1);
    if (fc) { matchConc(m!, fc, 'finalConcentration'); conc = convert(s, fc, cu); }
    if (fv) {
      if (base(fv).lt(base(sv!))) fail('finalVolume', 'finalBelowSolvent');
      den = convert(s, fv, 'mL');
      const fromVolume = num.div(den);
      if (conc && fromVolume.minus(conc).abs().gt(conc.times('0.000001'))) fail('finalConcentration', 'inconsistent');
      s.push(sub('C = ', mv, ` ${to} ÷ `, den, ` mL = `, fromVolume, ` ${cu}`));
    }
    const volume = fv ? tv.times(den).div(num) : tv.div(conc!);
    const c = fv ? num.div(den) : conc!;
    s.push(sub('V = ', tv, ` ${to} ÷ `, c, ` ${cu}`));
    return done('C = Qtot ÷ Vfinal  ;  V = Qc ÷ C', s, [out('volume', volume, 'mL'), out('concentration', c, cu)]);
  },
  flowRate(q) {
    const { totalVolume: vol, time } = q as Record<string, Quantity>;
    const s: Step[] = [];
    const v = convert(s, vol, 'mL');
    const seconds = base(time);
    if (time.unit !== 'h') s.push({ label: 'convert', parts: [...show(time), ' = ', seconds.div(3600), ' h'] });
    const result = v.times(3600).div(seconds);
    s.push(sub(v, ' mL ÷ ', seconds.div(3600), ' h'));
    return done('D = V ÷ T', s, [out('rate', result, 'mL/h')]);
  },
  drops(q) {
    const { totalVolume: vol, time, dropFactor: f } = q as Record<string, Quantity>;
    const s: Step[] = [];
    const v = convert(s, vol, 'mL');
    const seconds = base(time);
    const minutes = seconds.div(60);
    if (time.unit !== 'min') s.push({ label: 'convert', parts: [...show(time), ' = ', minutes, ' min'] });
    s.push(sub('(', v, ' mL × ', f.value, ' drops/mL) ÷ ', minutes, ' min'));
    return done('N = (V × F) ÷ T', s, [out('dropRate', v.times(f.value).times(60).div(seconds), 'drops/min')]);
  },
  duration(q) {
    const { totalVolume: vol, rate } = q as Record<string, Quantity>;
    const s: Step[] = [];
    const v = convert(s, vol, 'mL');
    const hours = v.div(rate.value);
    s.push(sub(v, ' mL ÷ ', rate.value, ' mL/h'));
    const totalSeconds = v.times(3600).div(rate.value).toDecimalPlaces(0);
    const h = totalSeconds.dividedToIntegerBy(3600), m = totalSeconds.mod(3600).dividedToIntegerBy(60), sec = totalSeconds.mod(60);
    s.push({ label: 'compute', parts: [hours, ' h ≈ ', h, ' h ', m, ' min ', sec, ' s'] });
    return done('T = V ÷ D', s, [out('time', hours, 'h'), out('timeMinutes', v.times(60).div(rate.value), 'min')]);
  },
  weight(q) {
    const { dosePerKg: d, patientWeight: w, dosesPerDay: n } = q;
    if (n && !n.value.isInteger()) fail('dosesPerDay', 'notInteger');
    const s: Step[] = [];
    const isMass = dimOf(d!.unit) === 'perKgMass';
    const du = (isMass ? 'mg/kg' : 'IU/kg') as Unit, u = (isMass ? 'mg' : 'IU') as Unit;
    const dv = convert(s, d!, du);
    const total = dv.times(w!.value);
    s.push(sub(dv, ` ${du} × `, w!.value, ' kg'));
    const outputs = [out('totalQuantity', total, u)];
    if (n) {
      s.push({ label: 'compute', parts: [total, ` ${u} ÷ `, n.value, ' = ', total.div(n.value), ` ${u}`] });
      outputs.push(out('perDose', total.div(n.value), u));
    }
    return done(n ? 'Q = d × P  ;  q = Q ÷ n' : 'Q = d × P', s, outputs);
  },
  conversion(q, v) {
    const x = q.value!;
    const to = (v.target || 'g') as Unit;
    if (dimOf(to) !== dimOf(x.unit)) fail('target', 'unitMismatch');
    const result = x.value.times(factorOf(x.unit)).div(factorOf(to));
    const s: Step[] = [
      { label: 'convert', parts: ['1 ', `${x.unit} = `, new D(factorOf(x.unit)).div(factorOf(to)), ` ${to}`] },
      sub(x.value, ' × ', new D(factorOf(x.unit)).div(factorOf(to))),
    ];
    return done('y = x × k', s, [out('converted', result, to)]);
  },
};

export function calculate(id: CalcId, values: Values): Outcome {
  const errors: FieldError[] = [];
  const q: Q = {};
  const inputs: Quantity[] = [];
  let ambiguous = false;
  const hidden = hiddenFields(id, values);
  for (const f of FIELDS[id]) {
    if (hidden.includes(f.key)) continue;
    if (f.kind === 'confirm') { if (values[f.key] !== 'yes') errors.push({ field: f.key, code: 'notConfirmed' }); continue; }
    if (f.kind !== 'number') continue;
    const raw = values[f.key]?.trim();
    if (!raw && f.optional) continue;
    const parsed = parseQuantity(raw);
    const unit = (values[`${f.key}Unit`] || f.unit) as Unit;
    if (!parsed.ok) { errors.push({ field: f.key, code: parsed.error }); continue; }
    if (!unitsOf(...f.dims!).includes(unit)) { errors.push({ field: f.key, code: 'unitMismatch' }); continue; }
    ambiguous ||= parsed.ambiguous;
    q[f.key] = { key: f.key, value: parsed.value, unit };
    inputs.push(q[f.key]!);
  }
  if (errors.length) {
    const incomplete = errors.every((e) => e.code === 'required' || e.code === 'notConfirmed');
    return { status: incomplete ? 'incomplete' : 'invalid', id, errors };
  }
  try {
    const c = RUN[id](q, values);
    return { status: 'valid', id, inputs, ...c, warnings: safetyWarnings(id, q, c, ambiguous) };
  } catch (e) {
    if (e instanceof Invalid) return { status: 'invalid', id, errors: e.errors };
    throw e;
  }
}
