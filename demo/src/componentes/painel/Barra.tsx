'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
const ABAS = [['/painel', 'Estoque'], ['/painel/pedidos', 'Pedidos'], ['/painel/movimentos', 'Histórico']];
export function Barra() { const p = usePathname(); return <nav className="barra" aria-label="Painel">{ABAS.map(([h, n]) => <Link key={h} href={h} aria-current={p === h ? 'page' : undefined}>{n}</Link>)}</nav>; }
