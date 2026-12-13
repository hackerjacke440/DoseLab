import Decimal from 'decimal.js';
/** Isolated Decimal constructor: 40 significant digits, no intermediate rounding to display places. */
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Dec = Decimal;
