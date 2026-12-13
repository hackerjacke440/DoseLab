import { factorOf } from '../engine/units';
import type { CalcId, Computation, Quantity, WarningCode } from '../engine/types';

/** Educational warnings. They never state that a dose is or is not clinically appropriate. */
export function safetyWarnings(id: CalcId, q: Record<string, Quantity | undefined>, c: Computation, ambiguous: boolean): WarningCode[] {
  const w: WarningCode[] = [];
  if (ambiguous) w.push('ambiguous');
  const volume = c.outputs.find((o) => o.key === 'volume' || o.key === 'v1');
  if (volume) {
    const ml = volume.value.times(factorOf(volume.unit));
    if (ml.lt('0.1')) w.push('smallVolume');
    if (q.capacity && ml.gt(q.capacity.value.times(factorOf(q.capacity.unit)))) w.push('capacity');
    // More than one whole stock container: a frequent sign of a unit or entry error.
    const stock = q.availableVolume;
    if (stock && ml.gt(stock.value.times(factorOf(stock.unit)))) w.push('largeFactor');
  }
  if (id === 'drops' && !c.outputs[0].value.isInteger()) w.push('wholeDrops');
  if (id === 'reconstitution') w.push('solventNotFinal');
  return w;
}
