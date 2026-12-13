import { useEffect, useState } from 'react';
import { D } from '../engine/decimal';
import { parseQuantity } from '../engine/parse';
import { localize } from '../engine/format';
import { tolerance, type Exercise } from '../content/exercises';
import type { Unit } from '../engine/units';
import { fill, useI18n } from './i18n';

export function isCorrect(e: Exercise, answer: string): boolean {
  if (e.kind === 'choice') return answer === String(e.correct);
  const p = parseQuantity(answer);
  return p.ok && p.value.minus(e.answer).abs().lte(new D(tolerance(e.answer)));
}

function Question({ e, answer, onAnswer, locked }: { e: Exercise; answer: string; onAnswer: (a: string) => void; locked: boolean }) {
  const { t, lang, text } = useI18n();
  return <fieldset disabled={locked}>
    <legend>{text(e.prompt[lang])}</legend>
    {e.kind === 'choice'
      ? e.options.map((o, i) => <label key={i} className="check"><input type="radio" name={e.id} checked={answer === String(i)} onChange={() => onAnswer(String(i))} /> <bdi>{text(o[lang])}</bdi></label>)
      : <div className="row"><input aria-label={t.quiz.answer} placeholder={t.quiz.answer} inputMode="decimal" dir="ltr" value={answer} onChange={(ev) => onAnswer(ev.target.value)} /><span className="unit">{t.unit[e.unit as Unit]}</span></div>}
  </fieldset>;
}

function Feedback({ e, answer }: { e: Exercise; answer: string }) {
  const { t, lang, text } = useI18n();
  const good = isCorrect(e, answer);
  const expected = e.kind === 'choice' ? e.options[e.correct][lang]
    : `${localize(new D(e.answer).toDecimalPlaces(1 + (tolerance(e.answer) === '0' ? 5 : 0)).toFixed(), lang)} ${t.unit[e.unit as Unit]}`;
  return <div className={`notice ${good ? 'ok' : 'bad'}`} role="status">
    <strong>{answer ? (good ? t.quiz.correct : t.quiz.wrong) : t.quiz.unanswered}</strong>
    {!good && <p>{fill(t.quiz.expected, { value: text(expected) })}</p>}
    <p><bdi>{text(e.explain[lang])}</bdi></p>
  </div>;
}

/** Guided practice: one question at a time, immediate feedback. */
export function Practice({ items, start, onSolved }: { items: Exercise[]; start?: string; onSolved: (id: string) => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((e) => e.id === start)));
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const e = items[index % items.length];
  if (!e) return null;
  return <form className="panel" onSubmit={(ev) => { ev.preventDefault(); if (!answer.trim()) return; setChecked(true); if (isCorrect(e, answer)) onSolved(e.id); }}>
    <p className="muted">{fill(t.quiz.question, { n: (index % items.length) + 1, total: items.length })} · {t.quiz[`level${e.level}`]}</p>
    <Question e={e} answer={answer} onAnswer={(a) => { setAnswer(a); setChecked(false); }} locked={false} />
    {checked && <Feedback e={e} answer={answer} />}
    <div className="actions">
      <button type="submit" className="primary">{t.quiz.check}</button>
      <button type="button" onClick={() => { setIndex(index + 1); setAnswer(''); setChecked(false); }}>{t.quiz.next}</button>
    </div>
  </form>;
}

const LIMIT = 600;
/** Assessment: deferred feedback, optional time limit. */
export function Exam({ items, onSolved }: { items: Exercise[]; onSolved: (id: string) => void }) {
  const { t } = useI18n();
  const [set, setSet] = useState<Exercise[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [deadline, setDeadline] = useState<number | null>(null);
  const [left, setLeft] = useState(LIMIT);
  const [finished, setFinished] = useState(false);

  const finish = () => { setFinished(true); set?.forEach((e) => isCorrect(e, answers[e.id] ?? '') && onSolved(e.id)); };
  useEffect(() => {
    if (!deadline || finished) return;
    const timer = setInterval(() => setLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [deadline, finished]);
  useEffect(() => { if (deadline && left === 0 && !finished) finish(); });

  const begin = (timed: boolean) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    setSet(shuffled.slice(0, 10)); setAnswers({}); setFinished(false); setLeft(LIMIT); setDeadline(timed ? Date.now() + LIMIT * 1000 : null);
  };
  if (!set) return <div className="panel"><p>{t.quiz.intro}</p><div className="actions">
    <button className="primary" onClick={() => begin(false)}>{t.quiz.start} — {t.quiz.untimed}</button>
    <button onClick={() => begin(true)}>{t.quiz.start} — {t.quiz.timed}</button></div></div>;
  const score = set.filter((e) => isCorrect(e, answers[e.id] ?? '')).length;
  return <div className="panel">
    {finished ? <><h2>{fill(t.quiz.score, { score, total: set.length })}</h2><h3>{t.quiz.review}</h3></>
      : deadline && <p className="timer" role="timer">{fill(t.quiz.remaining, { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })}</p>}
    {set.map((e) => <div key={e.id}><Question e={e} answer={answers[e.id] ?? ''} locked={finished} onAnswer={(a) => setAnswers((x) => ({ ...x, [e.id]: a }))} />{finished && <Feedback e={e} answer={answers[e.id] ?? ''} />}</div>)}
    <div className="actions">{finished ? <button className="primary" onClick={() => setSet(null)}>{t.quiz.restart}</button> : <button className="primary" onClick={finish}>{t.quiz.finish}</button>}</div>
  </div>;
}
