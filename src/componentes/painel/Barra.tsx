'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
const ABAS = [['/painel', 'Estoque'], ['/painel/pedidos', 'Pedidos'], ['/painel/pecas', 'Peças'], ['/painel/movimentos', 'Histórico']];
export function Barra() { const p = usePathname(); return <nav className="barra" aria-label="Painel">{ABAS.map(([h, n]) => <Link key={h} href={h} aria-current={(h === '/painel' ? p === h : p.startsWith(h)) ? 'page' : undefined}>{n}</Link>)}</nav>; }
