// Browser checks against the production build. Needs: npm run build, and the `playwright` package with Chromium.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

const URL = 'http://localhost:4173/';
const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 100; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
const page = await context.newPage();
const problems = [];
page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
page.on('pageerror', (e) => problems.push(e.message));
let passed = 0;
const check = async (name, fn) => { try { await fn(); passed++; console.log('  ok  ', name); } catch (e) { console.log('  FAIL', name, '\n', e.message); process.exitCode = 1; } };
const noOverflow = async (where) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow on ' + where);
const lang = (l) => page.getByTestId('lang').selectOption(l);

await page.goto(URL);
await check('French is the default', async () => assert.equal(await page.locator('h1').innerText(), 'Bienvenue sur DoseLab'));

await check('same calculation in FR → EN → AR keeps inputs and result', async () => {
  await page.getByTestId('nav-calculate').click();
  await page.getByTestId('card-ruleOfThree').click();
  for (const [n, v] of [['a', '500'], ['b', '5'], ['c', '125']]) await page.fill(`input[name=${n}]`, v);
  await page.check('input[name=confirm]');
  await page.click('button[type=submit]');
  const seen = {};
  for (const [l, dir, title, value] of [['fr', 'ltr', 'Règle de trois', '1,25'], ['en', 'ltr', 'Rule of Three', '1.25'], ['ar', 'rtl', 'قاعدة التناسب', '1,25']]) {
    await lang(l);
    assert.equal(await page.locator('h1').innerText(), title);
    assert.equal(await page.getByTestId('value').innerText(), value);
    assert.equal(await page.locator('html').getAttribute('dir'), dir);
    assert.equal(await page.inputValue('input[name=c]'), '125');
    assert.equal(await page.locator('.result p.math').first().getAttribute('dir'), 'ltr');
    await noOverflow(l);
    seen[l] = await page.locator('main').innerText();
  }
  for (const frenchOnly of [/Calculer/, /Résultat/, /Effacer/, /Vérification/]) { assert.doesNotMatch(seen.en, frenchOnly); assert.doesNotMatch(seen.ar, frenchOnly); }
});

await check('validation messages follow the language', async () => {
  await page.fill('input[name=a]', '0');
  await page.click('button[type=submit]');
  assert.match(await page.locator('.error').first().innerText(), /أكبر من الصفر/);
  await lang('en');
  assert.match(await page.locator('.error').first().innerText(), /greater than zero/);
  assert.equal(await page.getByTestId('value').count(), 0);
});

await check('every calculator computes its example without overflow', async () => {
  for (const id of ['dose', 'ruleOfThree', 'volume', 'concentration', 'dilution', 'reconstitution', 'flowRate', 'drops', 'duration', 'weight', 'conversion']) {
    await page.getByTestId('nav-calculate').click();
    await page.getByTestId('card-' + id).click();
    await page.getByRole('button', { name: 'Load an example' }).click();
    if (id === 'ruleOfThree') await page.check('input[name=confirm]');
    await page.click('button[type=submit]');
    assert.equal(await page.getByTestId('value').count(), 1, id);
    for (const l of ['fr', 'ar', 'en']) { await lang(l); await noOverflow(`${id}/${l}`); }
  }
});

await check('formula sheets open in all languages', async () => {
  await page.getByTestId('nav-learn').click();
  await page.getByTestId('card-formulas').click();
  await page.getByTestId('card-dilution').click();
  for (const l of ['fr', 'ar', 'en']) { await lang(l); assert.equal(await page.locator('.panel section').count(), 7); await noOverflow('sheet ' + l); }
});

await check('practice gives immediate feedback', async () => {
  await page.getByTestId('nav-learn').click();
  await page.getByTestId('card-student').click();
  await page.getByLabel('Your answer').fill('250');
  await page.getByRole('button', { name: 'Check' }).click();
  assert.match(await page.getByRole('status').innerText(), /Correct/);
});

await check('assessment scores at the end', async () => {
  await page.getByTestId('nav-learn').click();
  await page.getByTestId('card-exam').click();
  await page.getByRole('button', { name: /No time limit/ }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  assert.match(await page.locator('h2').first().innerText(), /Score: 0 of 10/);
});

await check('language, history and progress persist after reload', async () => {
  await lang('ar');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  assert.ok((await page.locator('.list li').count()) > 0);
  assert.match(await page.locator('progress').getAttribute('value'), /[1-9]/);
});

await check('works offline after the first visit', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.getByTestId('nav-calculate').click();
  await page.getByTestId('card-flowRate').click();
  await page.fill('input[name=totalVolume]', '1000');
  await page.fill('input[name=time]', '8');
  await page.click('button[type=submit]');
  assert.equal(await page.getByTestId('value').innerText(), '125');
  await context.setOffline(false);
});

await check('history can be deleted', async () => {
  await page.getByTestId('nav-settings').click();
  await page.getByRole('button', { name: 'حذف السجل والتقدّم' }).click();
  await page.getByRole('button', { name: 'تأكيد الحذف' }).click();
  await page.getByTestId('nav-home').click();
  assert.equal(await page.locator('.list li').count(), 0);
});

await check('no console errors', async () => assert.deepEqual(problems, []));

if (process.env.SHOTS) {
  const shot = async (name, l, prepare, scheme = 'light') => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme });
    const p = await c.newPage(); await p.goto(URL); await p.getByTestId('lang').selectOption(l); await prepare(p);
    await p.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: false }); await c.close();
  };
  const calc = async (p) => { await p.getByTestId('nav-calculate').click(); await p.getByTestId('card-ruleOfThree').click(); for (const [n, v] of [['a', '500'], ['b', '5'], ['c', '125']]) await p.fill(`input[name=${n}]`, v); await p.check('input[name=confirm]'); await p.click('button[type=submit]'); await p.waitForTimeout(900); };
  await shot('fr-home', 'fr', async () => {});
  await shot('ar-result', 'ar', calc);
  await shot('en-result-dark', 'en', calc, 'dark');
  await shot('ar-sheet', 'ar', async (p) => { await p.getByTestId('nav-learn').click(); await p.getByTestId('card-formulas').click(); await p.getByTestId('card-dose').click(); });
}
console.log(`${passed} browser checks passed`);
await browser.close();
process.kill(-server.pid);
