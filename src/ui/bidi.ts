
/** Isolate Latin and numeric runs inside Arabic text. */
export const isolate = (s: string): string => {
  const chars = Array.from(s.replace(/\u200F/g, ''));
  let result = '';
  let run = '';

  const isLatinOrNumber = (char: string) =>
    /[A-Za-zÀ-ÖØ-öø-ÿ0-9µ]/.test(char);

  const isConnector = (char: string) =>
    /[ .,()÷×=+\-−≈/→]/.test(char);

  const flush = () => {
    if (run) {
      result += '\u2066' + run + '\u2069';
      run = '';
    }
  };

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];

    if (isLatinOrNumber(char)) {
      run += char;
    } else if (run && isConnector(char)) {
  let j = i;

  while (j < chars.length && isConnector(chars[j])) {
    j++;
  }

  if (j < chars.length && isLatinOrNumber(chars[j])) {
    run += chars.slice(i, j).join('');
    i = j - 1;
  } else {
    flush();
    result += char;
  }
    } else {
      flush();
      result += char;
    }
  }

  flush();
  return result;
};

export function isolateAll<T>(tree: T): T {
  return (
    typeof tree === 'string'
      ? isolate(tree)
      : Object.fromEntries(
          Object.entries(tree as object).map(([k, v]) => [k, isolateAll(v)])
        )
  ) as T;
}
