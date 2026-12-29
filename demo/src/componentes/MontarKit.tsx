'use client';
import { comEstoque, useDemo } from '@/lib/demo';
import type { Kit } from '@/lib/vitrine';
import { MontarKit as Original } from './MontarKit.original';
export function MontarKit({ kit }: { kit: Kit }) { const e = useDemo(); return <Original kit={{ ...kit, grupos: kit.grupos.map(g => ({ ...g, pecas: g.pecas.map(p => comEstoque(p, e)) })) }} />; }
