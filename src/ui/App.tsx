import { useEffect, useState } from 'react';
import { CALC_IDS, type CalcId, type Values } from '../engine/types';
import type { Lang } from '../engine/format';
import { FORMULAS } from '../content/formulas';
import { EXERCISES } from '../content/exercises';
import { PATHS } from '../content/paths';
import { Calculator, EXAMPLES } from './Calculator';
import { Exam, Practice } from './Quiz';
import { fill, LangContext, MESSAGES, useI18n } from './i18n';
import { useStored } from './store';

type Tab = 'home' | 'calculate' | 'learn' | 'settings';
interface Route { tab: Tab; calc?: CalcId; learn?: 'formulas' | 'student' | 'pro' | 'paths' | 'exam'; sheet?: CalcId; exercise?: string }
interface Entry { id: CalcId; values: Values; at: number }
const LANGS: [Lang, string][] = [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية']];
const VERSION = '3.0.0';
const QUICK: CalcId[] = ['dose', 'ruleOfThree', 'flowRate', 'drops'];

export function App() {
  const [lang, setLang] = useStored<Lang>('lang', 'fr');
  const [theme, setTheme] = useStored<'system' | 'light' | 'dark'>('theme', 'system');
  const [large, setLarge] = useStored('large', false);
  const [keep, setKeep] = useStored('keepHistory', true);
  const [history, setHistory] = useStored<Entry[]>('history', []);
  const [solved, setSolved] = useStored<string[]>('solved', []);
  const [route, setRoute] = useState<Route>({ tab: 'home' });
  const [forms, setForms] = useState<Partial<Record<CalcId, Values>>>({});
  const [submitted, setSubmitted] = useState<Partial<Record<CalcId, boolean>>>({});
  const [online, setOnline] = useState(() => navigator.onLine);
  const t = MESSAGES[lang] ?? MESSAGES.fr;

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    // Only remove a theme this app set itself: a host page may have set its own.
    if (theme !== 'system') { root.dataset.theme = theme; root.dataset.own = 'true'; }
    else if (root.dataset.own) { delete root.dataset.theme; delete root.dataset.own; }
    root.dataset.large = String(large);
    document.title = 'DoseLab';
  }, [lang, theme, large]);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    addEventListener('online', on); addEventListener('offline', on);
    return () => { removeEventListener('online', on); removeEventListener('offline', on); };
  }, []);

  const go = (r: Route) => { setRoute(r); scrollTo(0, 0); };
  const solve = (id: string) => setSolved((s) => (s.includes(id) ? s : [...s, id]));
  const openCalc = (calc: CalcId) => go({ tab: 'calculate', calc });
  const form = (id: CalcId, v: Values) => { setForms((f) => ({ ...f, [id]: v })); setSubmitted((s) => ({ ...s, [id]: false })); };

  return <LangContext.Provider value={lang}>
    <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{t.app.skip}</a>
    <header>
      <span className="brand">DoseLab</span>
      <select aria-label={t.settings.language} data-testid="lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>{LANGS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
    </header>
    <nav aria-label={t.nav.main}>{(['home', 'calculate', 'learn', 'settings'] as Tab[]).map((tab) => <button key={tab} data-testid={`nav-${tab}`} aria-current={route.tab === tab ? 'page' : undefined} onClick={() => go({ tab })}>{t.nav[tab]}</button>)}</nav>
    <main id="main" tabIndex={-1}>
      {!online && <p className="notice warn" role="status">{t.app.offline}</p>}
      {route.tab === 'home' && <Home history={history} solved={solved} openCalc={openCalc} go={go} restore={(h) => { setForms((f) => ({ ...f, [h.id]: h.values })); setSubmitted((s) => ({ ...s, [h.id]: true })); openCalc(h.id); }} />}
      {route.tab === 'calculate' && !route.calc && <><h1>{t.nav.calculate}</h1><p className="notice warn">{t.app.noPatient}</p><Cards items={CALC_IDS.map((id) => ({ key: id, title: t.calc[id].title, desc: t.calc[id].desc, onClick: () => openCalc(id) }))} /></>}
      {route.tab === 'calculate' && route.calc && <>
        <button className="link" onClick={() => go({ tab: 'calculate' })}>{t.learn.back}</button>
        <Calculator key={route.calc} id={route.calc} values={forms[route.calc] ?? {}} submitted={!!submitted[route.calc]}
          onChange={(v) => form(route.calc!, v)}
          onReset={() => form(route.calc!, {})}
          onSubmit={(o) => { const id = route.calc!; setSubmitted((s) => ({ ...s, [id]: true })); if (o.status === 'valid' && keep) setHistory((h) => [{ id, values: forms[id] ?? {}, at: Date.now() }, ...h].slice(0, 20)); }}
          onFormula={() => go({ tab: 'learn', learn: 'formulas', sheet: route.calc })} />
      </>}
      {route.tab === 'learn' && <Learn route={route} go={go} solve={solve} tryExample={(id) => { form(id, { ...EXAMPLES[id] }); openCalc(id); }} openCalc={openCalc} />}
      {route.tab === 'settings' && <Settings {...{ lang, setLang, theme, setTheme, large, setLarge, keep, setKeep, history }} clear={() => { setHistory([]); setSolved([]); setForms({}); setSubmitted({}); }} />}
    </main>
    <footer><p>{t.app.disclaimer}</p><p><bdi>{t.app.creator}</bdi><br /><bdi>{t.app.copyright}</bdi></p></footer>
  </LangContext.Provider>;
}

function Cards({ items }: { items: { key: string; title: string; desc?: string; onClick: () => void }[] }) {
  return <div className="cards">{items.map((c) => <button key={c.key} data-testid={`card-${c.key}`} className="card" onClick={c.onClick}><strong>{c.title}</strong>{c.desc && <span>{c.desc}</span>}</button>)}</div>;
}

function Home({ history, solved, openCalc, go, restore }: { history: Entry[]; solved: string[]; openCalc: (c: CalcId) => void; go: (r: Route) => void; restore: (e: Entry) => void }) {
  const { t, lang, text } = useI18n();
  const next = EXERCISES.find((e) => !solved.includes(e.id));
  const done = EXERCISES.filter((e) => solved.includes(e.id)).length;
  return <>
    <h1>{t.home.welcome}</h1>
    <p className="muted">{t.app.tagline}</p>
    <h2>{t.home.quick}</h2>
    <Cards items={QUICK.map((id) => ({ key: id, title: t.calc[id].title, onClick: () => openCalc(id) }))} />
    <h2>{t.home.progress}</h2>
    <div className="panel"><p>{fill(t.home.solved, { done, total: EXERCISES.length })}</p><progress value={done} max={EXERCISES.length} aria-label={t.home.progress} />
      <h3>{t.home.suggested}</h3>
      {next ? <><p>{text(next.prompt[lang])}</p><button onClick={() => go({ tab: 'learn', learn: next.level === 3 ? 'pro' : 'student', exercise: next.id })}>{t.home.open}</button></> : <p>{t.home.allDone}</p>}
    </div>
    <h2>{t.home.recent}</h2>
    {history.length === 0 ? <p className="muted">{t.home.noRecent}</p> : <ul className="list">{history.slice(0, 5).map((h) => <li key={h.at}><button onClick={() => restore(h)}><strong>{t.calc[h.id].title}</strong><time>{new Date(h.at).toLocaleString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-MA' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}</time></button></li>)}</ul>}
  </>;
}

function Learn({ route, go, solve, tryExample, openCalc }: { route: Route; go: (r: Route) => void; solve: (id: string) => void; tryExample: (id: CalcId) => void; openCalc: (id: CalcId) => void }) {
  const { t, lang, text } = useI18n();
  const back = (r: Route) => <button className="link" onClick={() => go(r)}>{t.learn.back}</button>;
  if (!route.learn) return <><h1>{t.nav.learn}</h1><Cards items={[
    { key: 'formulas', title: t.learn.formulas, onClick: () => go({ tab: 'learn', learn: 'formulas' }) },
    { key: 'student', title: t.learn.student, desc: t.learn.studentDesc, onClick: () => go({ tab: 'learn', learn: 'student' }) },
    { key: 'pro', title: t.learn.pro, desc: t.learn.proDesc, onClick: () => go({ tab: 'learn', learn: 'pro' }) },
    { key: 'paths', title: t.learn.paths, onClick: () => go({ tab: 'learn', learn: 'paths' }) },
    { key: 'exam', title: t.learn.exam, desc: t.quiz.intro, onClick: () => go({ tab: 'learn', learn: 'exam' }) },
  ]} /></>;
  if (route.learn === 'formulas' && route.sheet) {
    const id = route.sheet, f = FORMULAS[id], s = f[lang];
    const rows: [string, string][] = [[t.formula.variables, s.variables], [t.formula.units, f.units], [t.formula.explain, s.explain], [t.formula.use, s.use], [t.formula.avoid, s.avoid], [t.formula.example, s.example], [t.formula.mistakes, s.mistakes]];
    const practice = EXERCISES.find((e) => e.topic === id);
    return <>{back({ tab: 'learn', learn: 'formulas' })}
      <h1>{t.calc[id].title}</h1>
      <p className="muted small">{t.formula.names} : <bdi lang="fr">{MESSAGES.fr.calc[id].title}</bdi> · <bdi lang="en">{MESSAGES.en.calc[id].title}</bdi> · <bdi lang="ar">{MESSAGES.ar.calc[id].title}</bdi></p>
      <div className="panel"><h2>{t.formula.expression}</h2><p className="math big" dir="ltr">{f.expression}</p>
        {rows.map(([h, body]) => <section key={h}><h3>{h}</h3><p dir={body === f.units ? "ltr" : undefined} className={body === f.units ? "math" : undefined}>{body === f.units ? body : text(body)}</p></section>)}
        <div className="actions"><button className="primary" onClick={() => tryExample(id)}>{t.form.example}</button><button onClick={() => openCalc(id)}>{t.formula.calculator}</button>
          {practice && <button onClick={() => go({ tab: 'learn', learn: practice.level === 3 ? 'pro' : 'student', exercise: practice.id })}>{t.formula.practice}</button>}</div>
      </div></>;
  }
  const items = EXERCISES.filter((e) => (route.learn === 'pro' ? e.level === 3 : e.level < 3));
  return <>{back({ tab: 'learn' })}
    <h1>{t.learn[route.learn]}</h1>
    {route.learn === 'formulas' && <Cards items={CALC_IDS.map((id) => ({ key: id, title: t.calc[id].title, desc: FORMULAS[id].expression, onClick: () => go({ tab: 'learn', learn: 'formulas', sheet: id }) }))} />}
    {(route.learn === 'student' || route.learn === 'pro') && <Practice key={route.learn + (route.exercise ?? '')} items={items} start={route.exercise} onSolved={solve} />}
    {route.learn === 'exam' && <Exam items={EXERCISES} onSolved={solve} />}
    {route.learn === 'paths' && PATHS.map((p) => <section key={p.id} className="panel"><h2>{p.title[lang]}</h2><p>{text(p.note[lang])}</p>
      <div className="actions">{p.calcs.map((c) => <button key={c} onClick={() => go({ tab: 'learn', learn: 'formulas', sheet: c })}>{t.calc[c].title}</button>)}</div></section>)}
  </>;
}

interface SettingsProps { lang: Lang; setLang: (l: Lang) => void; theme: 'system' | 'light' | 'dark'; setTheme: (v: 'system' | 'light' | 'dark') => void; large: boolean; setLarge: (v: boolean) => void; keep: boolean; setKeep: (v: boolean) => void; history: Entry[]; clear: () => void }
function Settings(p: SettingsProps) {
  const { t } = useI18n();
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(p.history, null, 2)], { type: 'application/json' }));
    a.download = 'doselab-history.json'; a.click(); URL.revokeObjectURL(a.href);
  };
  return <><h1>{t.nav.settings}</h1>
    <section className="panel"><h2>{t.settings.language}</h2><select aria-label={t.settings.language} value={p.lang} onChange={(e) => p.setLang(e.target.value as Lang)}>{LANGS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
      <h2>{t.settings.theme}</h2><select aria-label={t.settings.theme} value={p.theme} onChange={(e) => p.setTheme(e.target.value as SettingsProps['theme'])}>{(['system', 'light', 'dark'] as const).map((v) => <option key={v} value={v}>{t.settings[v]}</option>)}</select>
      <h2>{t.settings.access}</h2><label className="check"><input type="checkbox" checked={p.large} onChange={(e) => p.setLarge(e.target.checked)} /> {t.settings.largeText}</label></section>
    <section className="panel"><h2>{t.settings.history}</h2><label className="check"><input type="checkbox" checked={p.keep} onChange={(e) => p.setKeep(e.target.checked)} /> {t.settings.historyOn}</label>
      <div className="actions">{import.meta.env.MODE !== 'single' && p.history.length > 0 && <button onClick={download}>{t.settings.export}</button>}
        {confirm ? <><button className="danger" onClick={() => { p.clear(); setConfirm(false); setCleared(true); }}>{t.settings.confirmClear}</button><button onClick={() => setConfirm(false)}>{t.settings.cancel}</button></>
          : <button onClick={() => { setConfirm(true); setCleared(false); }}>{t.settings.clear}</button>}</div>
      {cleared && <p role="status">{t.settings.cleared}</p>}
      <h2>{t.settings.privacy}</h2><p>{t.settings.privacyText}</p><p>{t.app.noPatient}</p></section>
    <section className="panel"><h2>{t.settings.about}</h2><p>{t.settings.aboutText}</p><p><strong><bdi>{t.app.creator}</bdi></strong><br /><bdi>{t.app.copyright}</bdi></p><p className="muted">{fill(t.settings.version, { v: VERSION })}</p></section>
  </>;
}
