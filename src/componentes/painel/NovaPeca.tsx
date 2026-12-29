'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ativarPeca, criarPeca } from '@/app/painel/acoes';
import { CATEGORIAS } from '@/lib/loja';
import { enviarFotos, paraCentavos } from './fotos';
const GRADES: Record<string, string[]> = { 'P ao GG': ['P', 'M', 'G', 'GG'], '36 ao 46': ['36', '38', '40', '42', '44', '46'], '34 ao 40': ['34', '35', '36', '37', '38', '39', '40'], 'Tamanho único': ['Único'] };
export function NovaPeca() {
  const router = useRouter(), [fotos, setFotos] = useState<File[]>([]), [grade, setGrade] = useState('P ao GG'), [qtd, setQtd] = useState<Record<string, string>>({}), [indo, setIndo] = useState(''), [erro, setErro] = useState('');
  async function salvar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault(); const f = new FormData(ev.currentTarget), t = (n: string) => String(f.get(n) ?? ''); setErro(''); setIndo('Salvando...');
    // Só entram os tamanhos com número preenchido; 0 cadastra o tamanho como esgotado.
    const r = await criarPeca({ nome: t('nome'), categoria: t('categoria'), descricao: t('descricao'), preco: paraCentavos(t('preco')) }, GRADES[grade].filter(x => qtd[x]).map(x => ({ tamanho: x, qtd: Number(qtd[x]) }))).catch(() => ({ ok: false as const, erro: 'Sem conexão. Tente de novo.' }));
    if (!r.ok || !r.id) { setErro(r.ok ? 'Tente de novo.' : r.erro); setIndo(''); return; }
    setIndo('Enviando fotos...');
    const e = await enviarFotos(r.id, fotos);
    if (!e && fotos.length && f.get('ativar')) await ativarPeca(r.id, true);
    router.push(`/painel/pecas/${r.id}${e ? '?foto=erro' : ''}`);
  }
  return <form onSubmit={salvar} style={{ maxWidth: 620 }}>
    <label className="envio">{fotos.length ? `${fotos.length} foto(s) escolhida(s)` : 'Tirar ou escolher fotos'}<input name="fotos" type="file" accept="image/*" multiple onChange={e => setFotos([...e.target.files ?? []].slice(0, 8))} /></label>
    <label className="campo" style={{ marginTop: 18 }}>Nome da peça<input name="nome" required minLength={3} maxLength={90} /></label>
    <div className="par"><label className="campo">Categoria<select name="categoria">{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></label><label className="campo">Preço (R$)<input name="preco" inputMode="decimal" required placeholder="89,90" /></label></div>
    <label className="campo">Descrição (opcional)<textarea name="descricao" rows={3} maxLength={600} /></label>
    <p className="sub">Tamanhos e quantidades</p>
    <div className="filtros" role="group" aria-label="Tipo de grade">{Object.keys(GRADES).map(g => <button type="button" key={g} aria-pressed={g === grade} onClick={() => setGrade(g)}>{g}</button>)}</div>
    <div className="qtds">{GRADES[grade].map(t => <label className="campo" key={t}>{t}<input inputMode="numeric" pattern="[0-9]*" placeholder="não tem" value={qtd[t] ?? ''} onChange={e => setQtd({ ...qtd, [t]: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></label>)}</div>
    <label className="esc"><input type="checkbox" name="ativar" defaultChecked /><span>Já colocar na vitrine<small>Precisa de pelo menos uma foto</small></span></label>
    {erro && <p className="alerta" role="alert">{erro}</p>}<button className="bt cheio" disabled={!!indo}>{indo || 'Salvar peça'}</button></form>;
}
