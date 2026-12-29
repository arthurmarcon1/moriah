'use client';
import type { ComponentProps } from 'react';
import { comEstoque, useDemo } from '@/lib/demo';
import { CartaoPeca as Original } from './CartaoPeca.original';
export function CartaoPeca(p: ComponentProps<typeof Original>) { return <Original {...p} peca={comEstoque(p.peca, useDemo())} />; }
