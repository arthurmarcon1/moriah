'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { type Resultado, adicionarTamanho, apagarFoto, ativarPeca, moverFoto, salvarPeca } from '@/app/painel/acoes';
import { CATEGORIAS } from '@/lib/loja';
import { useFala } from './Fala';
import { enviarFotos, paraCentavos, paraTexto } from './fotos';
type P = { id: string; slug: string; nome: string; categoria: string; descricao: string; preco: number; ativo: boolean; precoExemplo: boolean; fotos: { id: string; src: string }[]; tamanhos: { id: string; rotulo: string; estoque: number }[] };
export function EditarPeca({ p }: { p: P }) {
  const [indo, comecar] = useTransition(), { falar, fala } = useFala(), router = useRouter(), [novo, setNovo] = useState({ tamanho: '', cor: '', qtd: '' });
  const fazer = (f: () => Promise<Resultado>, ok: string, depois?: () => void) => comecar(async () => { const r = await f(); falar(r.ok ? ok : r.erro); if (r.ok) depois?.(); });
  return <div style={{ maxWidth: 680 }}>
    <p><span className={`tag ${p.ativo ? 'on' : ''}`}>{p.ativo ? 'Na vitrine' : 'Pausada'}</span> {p.precoExemplo && <span className="tag ex">Preço de exemplo</span>}</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, margin: '16px 0 26px' }}><button className="bt" disabled={indo} onClick={() => fazer(() => ativarPeca(p.id, !p.ativo), p.ativo ? 'Peça pausada.' : 'Peça na vitrine.')}>{p.ativo ? 'Pausar' : 'Colocar na vitrine'}</button>{p.ativo && <a className="bt linha" href={`/peca/${p.slug}`}>Ver na loja</a>}</div>
    <h2 style={{ fontSize: 27 }}>Fotos</h2>
    <div className="fotosEd">{p.fotos.map((f, n) => <figure key={f.id}><Image src={f.src} alt={`Foto ${n + 1}`} width={200} height={250} /><figcaption><button disabled={indo || !n} aria-label={`Mover foto ${n + 1} para antes`} onClick={() => fazer(() => moverFoto(p.id, f.id, -1), 'Ordem salva.')}>←</button><button disabled={indo} aria-label={`Apagar foto ${n + 1}`} onClick={() => { if (confirm('Apagar esta foto?')) fazer(() => apagarFoto(p.id, f.id), 'Foto apagada.'); }}>Apagar</button><button disabled={indo || n === p.fotos.length - 1} aria-label={`Mover foto ${n + 1} para depois`} onClick={() => fazer(() => moverFoto(p.id, f.id, 1), 'Ordem salva.')}>→</button></figcaption></figure>)}</div>
    <label className="envio">{indo ? 'Um instante...' : 'Adicionar fotos'}<input type="file" accept="image/*" multiple disabled={indo} onChange={e => { const l = [...e.target.files ?? []]; e.target.value = ''; comecar(async () => { const erro = await enviarFotos(p.id, l); falar(erro ?? 'Fotos enviadas.'); router.refresh(); }); }} /></label>
    <form style={{ marginTop: 28 }} onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget), t = (n: string) => String(f.get(n) ?? ''); fazer(() => salvarPeca(p.id, { nome: t('nome'), categoria: t('categoria'), descricao: t('descricao'), preco: paraCentavos(t('preco')) }, f.get('confirmo') === 'on'), 'Peça salva.'); }}>
      <label className="campo">Nome da peça<input name="nome" required defaultValue={p.nome} /></label>
      <div className="par"><label className="campo">Categoria<select name="categoria" defaultValue={p.categoria}>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></label><label className="campo">Preço (R$)<input name="preco" inputMode="decimal" required defaultValue={paraTexto(p.preco)} /></label></div>
      {p.precoExemplo && <label className="esc"><input type="checkbox" name="confirmo" /><span>Confirmo que este preço é o real<small>Sem isso a peça não entra na vitrine</small></span></label>}
      <label className="campo">Descrição<textarea name="descricao" rows={3} maxLength={600} defaultValue={p.descricao} /></label><button className="bt" disabled={indo}>Salvar</button></form>
    <h2 style={{ fontSize: 27, margin: '34px 0 4px' }}>Tamanhos</h2><p className="nota">Para mudar quantidades, use a aba Estoque.</p>
    <ul className="baixa">{p.tamanhos.map(t => <li key={t.id}><span>{t.rotulo}</span><b>{t.estoque}</b></li>)}</ul>
    <form style={{ marginTop: 18 }} onSubmit={e => { e.preventDefault(); fazer(() => adicionarTamanho(p.id, { ...novo, qtd: Number(novo.qtd) || 0 }), 'Tamanho adicionado.', () => setNovo({ tamanho: '', cor: '', qtd: '' })); }}>
      <div className="qtds">{([['tamanho', 'Tamanho'], ['cor', 'Cor (opcional)'], ['qtd', 'Quantidade']] as const).map(([k, r]) => <label className="campo" key={k}>{r}<input required={k === 'tamanho'} inputMode={k === 'qtd' ? 'numeric' : undefined} value={novo[k]} onChange={e => setNovo({ ...novo, [k]: e.target.value })} /></label>)}</div><button className="bt linha" disabled={indo}>Adicionar tamanho</button></form>{fala}</div>;
}
