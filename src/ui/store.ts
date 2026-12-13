import { useEffect, useState } from 'react';
/** Local-only persistence. Every access is guarded: storage can be blocked. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem('doselab.' + key); return raw === null ? initial : (JSON.parse(raw) as T); } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem('doselab.' + key, JSON.stringify(value)); } catch { /* memory only */ } }, [key, value]);
  return [value, setValue] as const;
}
