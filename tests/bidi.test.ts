
import { describe, expect, it } from 'vitest';
import { isolate, isolateAll } from '../src/ui/bidi';

describe('bidirectional text isolation', () => {
  it('isolates quantities and units in Arabic text', () => {
    expect(isolate('جرعة 125 mg')).toBe(
      'جرعة \u2066125 mg\u2069'
    );
  });

  it('keeps accented French words together', () => {
    expect(isolate('Débit 20 drops/min')).toBe(
      '\u2066Débit 20 drops/min\u2069'
    );
  });

  it('isolates decimal values and units', () => {
    expect(isolate('التركيز 0.9 mg/mL')).toBe(
      'التركيز \u20660.9 mg/mL\u2069'
    );
  });

  it('keeps mathematical expressions together', () => {
    expect(isolate('A / B = C / X')).toBe(
      '\u2066A / B = C / X\u2069'
    );
  });

  it('does not isolate Arabic-only text', () => {
    expect(isolate('مرحبا بالعالم')).toBe('مرحبا بالعالم');
  });

  it('removes existing right-to-left marks', () => {
    expect(isolate('مرحبا\u200F 125 mg')).toBe(
      'مرحبا \u2066125 mg\u2069'
    );
  });

  it('processes nested translation objects', () => {
    expect(isolateAll({
      title: 'جرعة 125 mg',
      nested: { label: 'Débit 20 drops/min' }
    })).toEqual({
      title: 'جرعة \u2066125 mg\u2069',
      nested: { label: '\u2066Débit 20 drops/min\u2069' }
    });
  });
});
