import { useEffect, useRef } from 'react';
import { calculate, FIELDS, hiddenFields } from '../engine/calculators';
import { formatExact, formatNumber, localize } from '../engine/format';
import { unitsOf, type Unit } from '../engine/units';
import type { CalcId, FieldSpec, Outcome, Values } from '../engine/types';
import { useI18n } from './i18n';

export const EXAMPLES: Record<CalcId, Values> = {
  dose: { prescribed: '125', available: '500', availableVolume: '5' },
  ruleOfThree: { a: '500', b: '5', c: '125' },
  volume: { quantity: '300', concentration: '40' },
  concentration: { quantity: '1', quantityUnit: 'g', totalVolume: '250' },
  dilution: { unknown: 'v1', c1: '10', c2: '2', v2: '50' },
  reconstitution: { vialQuantity: '1', solventVolume: '3.6', finalVolume: '4', targetQuantity: '600' },
  flowRate: { totalVolume: '1000', time: '8' },
  drops: { totalVolume: '500', time: '4', dropFactor: '20' },
  duration: { totalVolume: '750', rate: '100' },
  weight: { dosePerKg: '15', patientWeight: '22' },
  conversion: { value: '2.5', valueUnit: 'g', target: 'mg' },
};

interface Props { id: CalcId; values: Values; submitted: boolean; onChange: (v: Values) => void; onSubmit: (o: Outcome) => void; onReset: () => void; onFormula: () => void }

export function Calculator({ id, values, submitted, onChange, onSubmit, onReset, onFormula }: Props) {
  const { t, lang } = useI18n();
  const resultRef = useRef<HTMLDivElement>(null);
  const jump = useRef(false);
  const outcome = submitted ? calculate(id, values) : null;
  const errors = outcome && outcome.status !== 'valid' ? outcome.errors : [];
  const hidden = hiddenFields(id, values);
  useEffect(() => { if (jump.current) { jump.current = false; resultRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });

  const set = (key: string, value: string) => {
    const next = { ...values, [key]: value };
    // A new set of proportional values needs a new confirmation.
    if (key !== 'confirm') delete next.confirm;
    onChange(next);
  };

  const field = (f: FieldSpec) => {
    const error = errors.find((e) => e.field === f.key);
    const errId = `${id}-${f.key}-error`;
    const label = t.field[f.key as keyof typeof t.field];
    const message = error && <p className="error" id={errId}>{t.error[error.code]}</p>;
    if (f.kind === 'confirm')
      return <div key={f.key} className="field"><label className="check"><input type="checkbox" name={f.key} checked={values.confirm === 'yes'} onChange={(e) => set('confirm', e.target.checked ? 'yes' : '')} aria-describedby={error ? errId : undefined} /> <span>{label}</span></label>{message}</div>;
    if (f.kind === 'choice')
      return <div key={f.key} className="field"><label htmlFor={`${id}-${f.key}`}>{label}</label>
        <select id={`${id}-${f.key}`} name={f.key} value={values[f.key] || f.options![0]} onChange={(e) => set(f.key, e.target.value)}>
          {f.options!.map((o) => <option key={o} value={o}>{f.key === 'unknown' ? t.field[o as 'c1'] : t.unit[o as Unit]}</option>)}
        </select>{message}</div>;
    const units = unitsOf(...f.dims!);
    return <div key={f.key} className="field">
      <label htmlFor={`${id}-${f.key}`}>{label}</label>
      <div className="row">
        <input id={`${id}-${f.key}`} name={f.key} inputMode="decimal" autoComplete="off" dir="ltr" value={values[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} aria-invalid={!!error} aria-describedby={error ? errId : undefined} />
        {units.length > 1
          ? <select name={`${f.key}Unit`} aria-label={`${t.field.unit} — ${label}`} value={values[`${f.key}Unit`] || f.unit} onChange={(e) => set(`${f.key}Unit`, e.target.value)}>{units.map((u) => <option key={u} value={u}>{t.unit[u]}</option>)}</select>
          : <span className="unit">{t.unit[f.unit!]}</span>}
      </div>{message}
    </div>;
  };

  return <>
    <h1>{t.calc[id].title}</h1>
    <p className="muted">{t.calc[id].desc}</p>
    <button type="button" className="link" onClick={onFormula}>{t.form.formulaLink}</button>
    <form className="panel" noValidate onSubmit={(e) => { e.preventDefault(); jump.current = true; onSubmit(calculate(id, values)); }}>
      {FIELDS[id].filter((f) => !hidden.includes(f.key)).map(field)}
      <p className="muted small">{t.form.decimalHint}</p>
      <div className="actions">
        <button type="submit" className="primary">{t.form.calculate}</button>
        <button type="button" onClick={onReset}>{t.form.reset}</button>
        <button type="button" onClick={() => onChange({ ...EXAMPLES[id] })}>{t.form.example}</button>
      </div>
    </form>
    <div ref={resultRef} aria-live="polite">
      {outcome && outcome.status !== 'valid' && <p className="notice bad" role="alert"><strong>{t.result[outcome.status]}</strong></p>}
      {outcome?.status === 'valid' && <Result outcome={outcome} values={values} lang={lang} />}
    </div>
  </>;
}

/** A number and its unit always stay together, in reading order. */
function Amount({ n, u }: { n: string; u: string }) {
  return <bdi dir={/[\u0600-\u06FF]/.test(u) ? 'rtl' : 'ltr'}>{n} {u}</bdi>;
}

function Result({ outcome, values, lang }: { outcome: Extract<Outcome, { status: 'valid' }>; values: Values; lang: 'fr' | 'en' | 'ar' }) {
  const { t, unit, expression } = useI18n();
  const name = (k: string) => t.output[k as keyof typeof t.output];
  const [main, ...others] = outcome.outputs;
  return <section className="panel result" data-testid="result">
    <h2>{t.result.title}</h2>
    <p className="bignum"><span>{name(main.key)}</span><strong><bdi dir={/[\u0600-\u06FF]/.test(unit(main.unit)) ? 'rtl' : 'ltr'}><span data-testid="value">{formatNumber(main.value, lang)}</span> {unit(main.unit)}</bdi></strong></p>
    {others.map((o) => <p key={o.key} className="second">{name(o.key)} : <strong><Amount n={formatNumber(o.value, lang)} u={unit(o.unit)} /></strong></p>)}
    <p className="notice ok">{t.result.status}</p>
    {outcome.warnings.map((w) => <p key={w} className="notice warn">{t.warning[w]}</p>)}
    {outcome.id === 'ruleOfThree' && <table className="proportion" dir="ltr"><tbody>
      <tr><td>{localize(values.a.replace(',', '.'), lang)} {unit(outcome.inputs[0].unit)}</td><td>→</td><td>{localize(values.b.replace(',', '.'), lang)} {unit(outcome.inputs[1].unit)}</td></tr>
      <tr><td>{localize(values.c.replace(',', '.'), lang)} {unit(outcome.inputs[2].unit)}</td><td>→</td><td><strong>X = {formatNumber(main.value, lang)} {unit(main.unit)}</strong></td></tr>
    </tbody></table>}
    <h3>{t.result.inputs}</h3>
    <dl>{outcome.inputs.map((i) => <div key={i.key}><dt>{t.field[i.key as keyof typeof t.field]}</dt><dd><Amount n={localize(i.value.toFixed(), lang)} u={unit(i.unit)} /></dd></div>)}</dl>
    <h3>{t.result.formula}</h3>
    <p className="math" dir="ltr">{outcome.formula}</p>
    <h3>{t.result.steps}</h3>
    <ol className="steps">{outcome.steps.map((s, i) => <li key={i}><span className="muted">{t.stepLabel[s.label]}</span><span className="math" dir="ltr">{expression(s.parts)}</span></li>)}</ol>
    <p className="muted small">{t.result.exact} : <Amount n={formatExact(main.value, lang)} u={unit(main.unit)} /><br />{t.result.rounding}</p>
    <p className="notice warn">{t.result.reminder}</p>
  </section>;
}
