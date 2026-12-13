import type { Dec } from './decimal';
import type { Unit, Dimension } from './units';

export const CALC_IDS = ['dose', 'ruleOfThree', 'volume', 'concentration', 'dilution', 'reconstitution', 'flowRate', 'drops', 'duration', 'weight', 'conversion'] as const;
export type CalcId = (typeof CALC_IDS)[number];

export type ErrorCode = 'required' | 'notNumber' | 'negative' | 'zero' | 'tooLarge' | 'unitMismatch' | 'notConfirmed' | 'cannotConcentrate' | 'finalBelowSolvent' | 'needOneOf' | 'inconsistent' | 'notInteger' | 'targetAboveStock';
export interface FieldError { field: string; code: ErrorCode }

export interface FieldSpec {
  key: string;
  kind: 'number' | 'confirm' | 'choice';
  dims?: Dimension[];
  unit?: Unit;
  options?: string[];
  optional?: boolean;
}
export type Values = Record<string, string>;

/** Language-neutral expression: numbers stay Decimal until the UI formats them. */
export type Part = string | Dec;
export interface Step { label: 'convert' | 'formula' | 'substitute' | 'compute' | 'result' | 'check'; parts: Part[] }
export interface Quantity { key: string; value: Dec; unit: Unit }
export type WarningCode = 'ambiguous' | 'capacity' | 'smallVolume' | 'wholeDrops' | 'solventNotFinal' | 'largeFactor';

export interface Computation { formula: string; steps: Step[]; outputs: Quantity[] }
export type Outcome =
  | ({ status: 'valid'; id: CalcId; inputs: Quantity[]; warnings: WarningCode[] } & Computation)
  | { status: 'incomplete' | 'invalid'; id: CalcId; errors: FieldError[] };
