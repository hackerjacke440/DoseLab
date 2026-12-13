/** Latin/numeric runs (quantities, units, formulas) inside Arabic text are isolated left to right. */
const RUN = /\(*[A-Za-z0-9µ](?:[A-Za-z0-9µ .,()÷×=+\-−≈/→]*[A-Za-z0-9µ)])?/g;
export const isolate = (s: string) => s.replace(/‏/g, '').replace(RUN, '⁦$&⁩');
export function isolateAll<T>(tree: T): T {
  return (typeof tree === 'string' ? isolate(tree) : Object.fromEntries(Object.entries(tree as object).map(([k, v]) => [k, isolateAll(v)]))) as T;
}
