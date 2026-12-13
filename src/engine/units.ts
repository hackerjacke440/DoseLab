export type Dimension = 'mass' | 'activity' | 'volume' | 'time' | 'concMass' | 'concActivity' | 'rate' | 'drops' | 'dropFactor' | 'weight' | 'perKgMass' | 'perKgActivity' | 'count';

interface UnitDef { dim: Dimension; factor: string }
/** factor = how many base units one unit is worth. Bases: mg, IU, mL, s, mg/mL, IU/mL, mL/h, kg, mg/kg, IU/kg. */
export const UNITS = {
  g: { dim: 'mass', factor: '1000' }, mg: { dim: 'mass', factor: '1' }, mcg: { dim: 'mass', factor: '0.001' },
  IU: { dim: 'activity', factor: '1' },
  L: { dim: 'volume', factor: '1000' }, mL: { dim: 'volume', factor: '1' }, mcL: { dim: 'volume', factor: '0.001' },
  h: { dim: 'time', factor: '3600' }, min: { dim: 'time', factor: '60' }, s: { dim: 'time', factor: '1' },
  'mg/mL': { dim: 'concMass', factor: '1' }, 'g/L': { dim: 'concMass', factor: '1' }, 'mcg/mL': { dim: 'concMass', factor: '0.001' },
  'mg/L': { dim: 'concMass', factor: '0.001' }, 'g/mL': { dim: 'concMass', factor: '1000' },
  'IU/mL': { dim: 'concActivity', factor: '1' },
  'mL/h': { dim: 'rate', factor: '1' },
  'drops/min': { dim: 'drops', factor: '1' },
  'drops/mL': { dim: 'dropFactor', factor: '1' },
  kg: { dim: 'weight', factor: '1' },
  'g/kg': { dim: 'perKgMass', factor: '1000' }, 'mg/kg': { dim: 'perKgMass', factor: '1' }, 'mcg/kg': { dim: 'perKgMass', factor: '0.001' },
  'IU/kg': { dim: 'perKgActivity', factor: '1' },
  '×': { dim: 'count', factor: '1' },
} as const satisfies Record<string, UnitDef>;

export type Unit = keyof typeof UNITS;
export const unitsOf = (...dims: Dimension[]): Unit[] => (Object.keys(UNITS) as Unit[]).filter((u) => dims.includes(UNITS[u].dim));
export const dimOf = (u: Unit): Dimension => UNITS[u].dim;
export const factorOf = (u: Unit): string => UNITS[u].factor;
