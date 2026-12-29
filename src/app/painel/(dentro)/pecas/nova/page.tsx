import { NovaPeca } from '@/componentes/painel/NovaPeca';
import { exigirPainel } from '@/lib/painel';
export default async function Nova() { await exigirPainel(); return <><h2 style={{ marginBottom: 18 }}>Nova <i>peça</i></h2><NovaPeca /></>; }
