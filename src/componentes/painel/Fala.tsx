'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
type Aviso = { texto: string; desfazer?: () => void };
export function useFala() {
  const [a, setA] = useState<Aviso | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const falar = useCallback((texto: string, desfazer?: () => void) => { clearTimeout(t.current); setA({ texto, desfazer }); t.current = setTimeout(() => setA(null), desfazer ? 9000 : 4500); }, []);
  const fala = <div className="fala" role="status" hidden={!a}>{a?.texto}{a?.desfazer && <button onClick={() => { a.desfazer?.(); setA(null); }}>Desfazer</button>}</div>;
  return { falar, fala };
}
