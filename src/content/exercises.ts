import type { CalcId } from '../engine/types';

type L = { fr: string; en: string; ar: string };
interface Common { id: string; level: 1 | 2 | 3; topic: CalcId; prompt: L; explain: L }
export type Exercise = Common & ({ kind: 'number'; answer: string; unit: string } | { kind: 'choice'; options: L[]; correct: number });

const n = (id: string, level: 1 | 2 | 3, topic: CalcId, answer: string, unit: string, prompt: L, explain: L): Exercise => ({ kind: 'number', id, level, topic, answer, unit, prompt, explain });
const c = (id: string, level: 1 | 2 | 3, topic: CalcId, options: L[], correct: number, prompt: L, explain: L): Exercise => ({ kind: 'choice', id, level, topic, options, correct, prompt, explain });
const t = (fr: string, en: string, ar: string): L => ({ fr, en, ar });
/** Working written once; French and Arabic use the decimal comma. */
const same = (x: string) => { const comma = x.replace(/(\d)\.(\d)/g, '$1,$2'); return t(comma, x, comma); };

/** Numeric answers are worked by hand and independent of the engine; tests compare the two. */
export const EXERCISES: Exercise[] = [
  n('u1', 1, 'conversion', '250', 'mg', t('Convertissez 0,25 g en mg.', 'Convert 0.25 g to mg.', 'حوّل 0,25 g إلى mg.'), same('0.25 × 1000 = 250')),
  n('u2', 1, 'conversion', '1500', 'mL', t('Convertissez 1,5 L en mL.', 'Convert 1.5 L to mL.', 'حوّل 1,5 L إلى mL.'), same('1.5 × 1000 = 1500')),
  n('u3', 1, 'conversion', '150', 'min', t('Convertissez 2,5 h en minutes.', 'Convert 2.5 h to minutes.', 'حوّل 2,5 h إلى دقائق.'), same('2.5 × 60 = 150')),
  c('u4', 1, 'conversion', [same('0,5 mg'), same('5 mg'), same('50 mg')], 0, t('500 µg correspondent à :', '500 mcg equals:', '‏500 µg تساوي:'), t('1000 µg = 1 mg.', '1000 mcg = 1 mg.', '‏1000 µg = 1 mg.')),
  n('r1', 1, 'ruleOfThree', '4', 'mL', t('100 mg correspondent à 2 mL dans une solution. Quel volume contient 200 mg ?', 'In a solution, 100 mg corresponds to 2 mL. What volume contains 200 mg?', 'في محلول، يقابل 100 mg حجم 2 mL. ما الحجم الذي يحتوي 200 mg؟'), same('(200 × 2) ÷ 100 = 4')),
  n('r2', 2, 'ruleOfThree', '1.5', 'mL', t('Flacon : 40 mg dans 1 mL. Quel volume pour 60 mg ?', 'Vial: 40 mg in 1 mL. What volume for 60 mg?', 'قارورة: 40 mg في 1 mL. ما الحجم المقابل لـ 60 mg؟'), same('(60 × 1) ÷ 40 = 1.5')),
  n('d1', 2, 'dose', '7.5', 'mL', t('Quantité à préparer : 750 mg. Disponible : 1 g dans 10 mL. Volume ?', 'Quantity to prepare: 750 mg. Available: 1 g in 10 mL. Volume?', 'الكمية المطلوب تحضيرها: 750 mg. المتوفر: 1 g في 10 mL. ما الحجم؟'), same('(750 ÷ 1000) × 10 = 7.5')),
  n('k1', 2, 'concentration', '2', 'mg/mL', t('500 mg dans un volume total de 250 mL : quelle concentration en mg/mL ?', '500 mg in a total volume of 250 mL: what concentration in mg/mL?', '‏500 mg في حجم كلي 250 mL: ما التركيز بوحدة mg/mL؟'), same('500 ÷ 250 = 2')),
  n('l1', 2, 'dilution', '5', 'mL', t('Solution à 10 mg/mL. Préparez 25 mL à 2 mg/mL : quel volume de solution initiale ?', 'Stock at 10 mg/mL. Prepare 25 mL at 2 mg/mL: what volume of stock?', 'محلول بتركيز 10 mg/mL. لتحضير 25 mL بتركيز 2 mg/mL، ما حجم المحلول الأصلي؟'), same('(2 × 25) ÷ 10 = 5')),
  n('f1', 2, 'flowRate', '83.333333', 'mL/h', t('500 mL en 6 h : quel débit en mL/h (au dixième) ?', '500 mL over 6 h: what rate in mL/h (to one decimal)?', '‏500 mL خلال 6 h: ما المعدل بوحدة mL/h (برقم عشري واحد)؟'), same('500 ÷ 6 ≈ 83.3')),
  n('g1', 2, 'drops', '33.333333', 'drops/min', t('1000 mL en 10 h, perfuseur à 20 gouttes/mL : combien de gouttes par minute (au dixième) ?', '1000 mL over 10 h, set of 20 drops/mL: how many drops per minute (to one decimal)?', '‏1000 mL خلال 10 h بجهاز 20 قطرة/mL: كم قطرة في الدقيقة (برقم عشري واحد)؟'), same('(1000 × 20) ÷ 600 ≈ 33.3')),
  n('t1', 2, 'duration', '6', 'h', t('480 mL à 80 mL/h : durée en heures ?', '480 mL at 80 mL/h: duration in hours?', '‏480 mL بمعدل 80 mL/h: ما المدة بالساعات؟'), same('480 ÷ 80 = 6')),
  n('m1', 3, 'weight', '100', 'mg', t('Exercice : 20 mg/kg/jour, poids 15 kg, 3 prises égales. Quantité par prise en mg ?', 'Exercise: 20 mg/kg/day, weight 15 kg, 3 equal doses. Amount per dose in mg?', 'تمرين: 20 mg/kg في اليوم، الوزن 15 kg، ثلاث جرعات متساوية. ما الكمية في كل جرعة بوحدة mg؟'), same('20 × 15 = 300 ; 300 ÷ 3 = 100')),
  n('s1', 3, 'reconstitution', '3', 'mL', t('Flacon de 2 g ; volume final après reconstitution : 8 mL. Quel volume pour 750 mg ?', '2 g vial; final volume after reconstitution: 8 mL. What volume for 750 mg?', 'قارورة 2 g، والحجم النهائي بعد إعادة التحضير 8 mL. ما الحجم المقابل لـ 750 mg؟'), same('2000 ÷ 8 = 250 ; 750 ÷ 250 = 3')),
  n('s2', 3, 'flowRate', '10', 'mL/h', t('200 mg dans 50 mL. L’exercice demande 40 mg par heure. Débit en mL/h ?', '200 mg in 50 mL. The exercise asks for 40 mg per hour. Rate in mL/h?', '‏200 mg في 50 mL. يطلب التمرين 40 mg في الساعة. ما المعدل بوحدة mL/h؟'), same('200 ÷ 50 = 4 ; 40 ÷ 4 = 10')),
  c('e1', 3, 'dose', [t('C’est correct.', 'It is correct.', 'الحساب صحيح.'), t('Le rapport est inversé.', 'The ratio is upside down.', 'النسبة مقلوبة.'), t('Il fallait convertir en litres.', 'It needed converting to litres.', 'كان يجب التحويل إلى اللتر.')], 1, t('Pour 125 mg avec 500 mg/5 mL, on a écrit : (500 ÷ 125) × 5 = 20 mL. Quelle est l’erreur ?', 'For 125 mg from 500 mg/5 mL, someone wrote: (500 ÷ 125) × 5 = 20 mL. What is the error?', 'لتحضير 125 mg من 500 mg/5 mL كُتب: ‏(500 ÷ 125) × 5 = 20 mL. ما الخطأ؟'), t('(125 ÷ 500) × 5 = 1,25 mL. Le résultat dépassait le volume disponible : un signal d’alerte.', '(125 ÷ 500) × 5 = 1.25 mL. The result exceeded the available volume: a warning sign.', '‏(125 ÷ 500) × 5 = 1,25 mL. تجاوزت النتيجة الحجم المتوفر، وهذه علامة إنذار.')),
  c('e2', 3, 'dose', [t('Refaire le calcul séparément, puis comparer.', 'Each recalculates separately, then compare.', 'يعيد كل واحد الحساب على حدة ثم تُقارن النتائج.'), t('Lire le calcul du collègue et approuver.', 'Read the colleague’s working and agree.', 'قراءة حساب الزميل والموافقة عليه.'), t('Faire la moyenne des deux résultats.', 'Average the two results.', 'أخذ متوسط النتيجتين.')], 0, t('Qu’est-ce qu’une double vérification indépendante ?', 'What is an independent double check?', 'ما التحقق المزدوج المستقل؟'), t('L’indépendance évite de reproduire la même erreur.', 'Independence avoids copying the same error.', 'الاستقلالية تمنع تكرار الخطأ نفسه.')),
  c('e3', 3, 'conversion', [same('2 mg'), same('0,2 mg'), same('20 mg')], 1, t('Une préparation indique 200 µg. Quelle valeur en mg est équivalente ?', 'A preparation is labelled 200 mcg. Which value in mg is equivalent?', 'كُتب على تحضير 200 µg. ما القيمة المكافئة بوحدة mg؟'), t('200 ÷ 1000 = 0,2 mg. Un facteur 10 ou 1000 est une erreur grave fréquente.', '200 ÷ 1000 = 0.2 mg. A tenfold or thousandfold slip is a common serious error.', '‏200 ÷ 1000 = 0,2 mg. الخطأ بعشرة أضعاف أو ألف ضعف خطأ خطير شائع.')),
];

/** Exact answers must match; long decimals are accepted to the nearest tenth, as the prompt asks. */
export const tolerance = (answer: string) => ((answer.split('.')[1]?.length ?? 0) > 3 ? '0.05' : '0');
