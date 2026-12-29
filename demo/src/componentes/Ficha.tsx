'use client';
import { comEstoque, useDemo } from '@/lib/demo';
import type { Peca } from '@/lib/vitrine';
import { Ficha as Original } from './Ficha.original';
export function Ficha({ peca }: { peca: Peca }) { return <Original peca={comEstoque(peca, useDemo())} />; }
