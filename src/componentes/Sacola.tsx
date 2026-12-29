'use client';
import Image from 'next/image';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { digitos } from '@/lib/cliente';
import { brl } from '@/lib/loja';
import type { Conferida, Item } from '@/lib/sacola';
import type { Entrega } from '@/lib/vitrine';

const CHAVE = 'moriah-sacola-1';
type Resposta = Conferida & { entregas: Entrega[] };
type Ctx = { quantas: number; abrir: () => void; colocar: (i: Item, origem?: Element | null) => Promise<void> };
const Contexto = createContext<Ctx | null>(null);
export const useSacola = () => { const c = useContext(Contexto); if (!c) throw new Error('Sacola fora do contexto'); return c; };
const ler = (): Item[] => { try { const x = JSON.parse(localStorage.getItem(CHAVE) ?? '[]'); return Array.isArray(x) ? x : []; } catch { return []; } };
const gravar = (i: Item[]) => { try { localStorage.setItem(CHAVE, JSON.stringify(i)); } catch {} };
/** A foto da peça voa até o botão da sacola. Só enfeite: se algo faltar, segue sem animar. */
async function voar(origem?: Element | null) {
  const foto = origem?.querySelector('img'), alvo = document.querySelector('.sacola'), de = origem?.getBoundingClientRect(), para = alvo?.getBoundingClientRect();
  if (!foto || !alvo || !de || !para || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.parado !== undefined) return;
  const c = document.createElement('img'); c.src = foto.currentSrc || foto.src; c.alt = ''; c.className = 'voando';
  Object.assign(c.style, { left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px` }); document.body.append(c);
  const x = para.left + para.width / 2 - de.left - de.width / 2, y = para.top + para.height / 2 - de.top - de.height / 2;
  try { await c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.35}px,${y * 0.35 - 60}px) scale(.42) rotate(-7deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x}px,${y}px) scale(.05) rotate(9deg)`, opacity: 0.5 }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).finished; } catch {} finally { c.remove(); }
}
const VAZIO = { nome: '', email: '', telefone: '', cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' };

export function ProvedorSacola({ children }: { children: React.ReactNode }) {
  const [itens, setItens] = useState<Item[]>([]), [r, setR] = useState<Resposta | null>(null), [avisos, setAvisos] = useState<string[]>([]);
  const [etapa, setEtapa] = useState<'sacola' | 'dados'>('sacola'), [ocupada, setOcupada] = useState(false), [entrega, setEntrega] = useState('retirada');
  const [form, setForm] = useState(VAZIO), [campos, setCampos] = useState<Record<string, string>>({});
  const janela = useRef<HTMLDialogElement>(null), ultima = useRef<Resposta | null>(null), vez = useRef(0);

  // Todo ajuste passa pelo servidor, que devolve a sacola já dentro do estoque.
  const conferir = useCallback(async (novos: Item[]) => {
    const minha = ++vez.current; setOcupada(true);
    try {
      const x = await fetch('/api/sacola', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ itens: novos }) });
      if (minha !== vez.current) return;
      if (x.status === 400) { gravar([]); setItens([]); setR(null); setAvisos(['A sacola guardada não valia mais e foi esvaziada.']); return; }
      const d = await x.json();
      if (!x.ok) { setAvisos([d.erro]); return; }
      const c = d as Resposta, mudaram = c.linhas.filter(l => ultima.current?.linhas.some(a => a.chave === l.chave && a.unitario !== l.unitario)).map(l => `O preço de ${l.nome} mudou para ${brl(l.unitario)}.`);
      ultima.current = c; gravar(c.itens); setItens(c.itens); setR(c); setAvisos([...c.avisos, ...mudaram]);
    } catch { if (minha === vez.current) setAvisos(['Sem conexão para conferir a sacola. Tente de novo.']); }
    finally { if (minha === vez.current) setOcupada(false); }
  }, []);
  useEffect(() => {
    const puxar = () => setItens(ler());
    puxar(); addEventListener('storage', puxar);
    return () => removeEventListener('storage', puxar);
  }, []);
  const mostrar = () => { if (!janela.current?.open) janela.current?.showModal(); };
  const abrir = useCallback(() => { setEtapa('sacola'); mostrar(); void conferir(ler()); }, [conferir]);
  const colocar = useCallback(async (i: Item, origem?: Element | null) => { setEtapa('sacola'); const pronta = conferir([...ler(), i]); await voar(origem); mostrar(); await pronta; }, [conferir]);
  const valor = useMemo(() => ({ quantas: itens.reduce((s, i) => s + i.q, 0), abrir, colocar }), [itens, abrir, colocar]);
  const mudar = (n: number, d: number) => { if (!r) return; void conferir(r.itens.flatMap((i, k) => k !== n ? [i] : i.q + d < 1 ? [] : [{ ...i, q: i.q + d }])); };

  const escolhida = r?.entregas.find(e => e.id === entrega) ?? r?.entregas[0], total = (r?.subtotal ?? 0) + (escolhida?.preco ?? 0), comEndereco = escolhida && escolhida.id !== 'retirada';
  async function fechar(ev: React.FormEvent) {
    ev.preventDefault(); if (!r || !escolhida || ocupada) return;
    setOcupada(true); setCampos({}); setAvisos([]);
    try {
      const { nome, email, telefone, ...endereco } = form;
      const x = await fetch('/api/pedidos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ itens: r.itens, cliente: { nome, email, telefone }, entrega: escolhida.id, endereco: comEndereco ? endereco : null, totalVisto: total }) });
      const d = await x.json();
      if (x.ok) { gravar([]); location.assign(d.pagar ?? `/pedido/${d.id}`); return; }
      if (d.mudou) { setEtapa('sacola'); await conferir(r.itens); }
      setCampos(d.campos ?? {}); setAvisos(a => [...new Set([d.erro, ...(d.mudou ? a : [])])]);
    } catch { setAvisos(['Sem conexão. Nada foi cobrado. Tente de novo.']); }
    setOcupada(false);
  }
  const campo = (nome: keyof typeof VAZIO, rotulo: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="campo">{rotulo}<input name={nome} required value={form[nome]} onChange={e => setForm({ ...form, [nome]: e.target.value })} aria-invalid={!!campos[nome]} aria-describedby={campos[nome] ? `erro-${nome}` : undefined} {...extra} />{campos[nome] && <span className="erro" id={`erro-${nome}`}>{campos[nome]}</span>}</label>);

  return <Contexto.Provider value={valor}>{children}
    <dialog ref={janela} className="carrinho" aria-label="Sacola de compras" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button className="x" aria-label="Fechar" onClick={() => janela.current?.close()}>×</button>
      <div className="gaveta" aria-busy={ocupada}>
        <h2>{etapa === 'sacola' ? 'Sua sacola' : 'Fechar pedido'}</h2>
        <div className="corpo">
          <div role="alert">{avisos.map(a => <p className="alerta" key={a}>{a}</p>)}</div>
          {etapa === 'sacola' && <div className={ocupada ? 'girando' : ''}>
            {r?.linhas.map((l, n) => <div className="it" key={l.chave}>
              {l.foto ? <Image src={l.foto.src} alt="" width={76} height={95} /> : <span />}
              <div><strong>{l.nome}</strong><span className="nota">{l.detalhe}</span><br /><div className="passo"><button aria-label={`Diminuir ${l.nome}`} onClick={() => mudar(n, -1)}>−</button><b>{l.item.q}</b><button aria-label={`Aumentar ${l.nome}`} disabled={!l.podeMais} onClick={() => mudar(n, 1)}>+</button></div></div>
              <b>{brl(l.total)}</b>
            </div>)}
            {!r?.linhas.length && <p>{ocupada ? 'Conferindo a sacola...' : 'A sacola está vazia. Escolha uma peça e o tamanho para começar.'}</p>}
          </div>}
          {etapa === 'dados' && r && <form id="fechar" onSubmit={fechar}>
            {campo('nome', 'Nome', { autoComplete: 'name', minLength: 3 })}
            {campo('email', 'E-mail', { type: 'email', autoComplete: 'email' })}
            {campo('telefone', 'Telefone com DDD', { type: 'tel', autoComplete: 'tel-national', inputMode: 'tel' })}
            <p className="sub">Entrega</p>
            {r.entregas.map(e => <label className="esc" key={e.id}><input type="radio" name="entrega" checked={escolhida?.id === e.id} onChange={() => setEntrega(e.id)} /><span>{e.nome}</span><b>{e.preco ? brl(e.preco) : 'Grátis'}</b></label>)}
            {comEndereco && <div style={{ marginTop: 14 }}>
              {campo('cep', 'CEP', { autoComplete: 'postal-code', inputMode: 'numeric', onBlur: () => setForm(f => ({ ...f, cep: digitos(f.cep) })) })}
              {campo('rua', 'Rua', { autoComplete: 'address-line1' })}
              <div className="par">{campo('numero', 'Número')}{campo('complemento', 'Complemento', { required: false })}</div>
              {campo('bairro', 'Bairro')}
              <div className="par">{campo('cidade', 'Cidade', { autoComplete: 'address-level2' })}{campo('uf', 'Estado', { autoComplete: 'address-level1', maxLength: 2, placeholder: 'RS' })}</div>
            </div>}
            <p className="sub">Pagamento</p>
            <p>Pix ou cartão, na página segura do meio de pagamento. As peças ficam reservadas por 30 minutos.</p>
            <button className="txt" type="button" onClick={() => setEtapa('sacola')}>Voltar para a sacola</button>
          </form>}
        </div>
        {!!r?.linhas.length && <div className="pe">
          <div><span>{etapa === 'sacola' ? 'Subtotal' : 'Total com entrega'}</span><b>{brl(etapa === 'sacola' ? r.subtotal : total)}</b></div>
          {etapa === 'sacola' ? <button className="bt cheio" disabled={ocupada} onClick={() => { setAvisos([]); setEtapa('dados'); }}>Fechar pedido</button> : <button className="bt cheio" form="fechar" disabled={ocupada}>{ocupada ? 'Reservando...' : 'Ir para o pagamento'}</button>}
        </div>}
      </div>
    </dialog>
  </Contexto.Provider>;
}
export function BotaoSacola() { const s = useSacola(); return <button className="sacola" onClick={s.abrir}>Sacola <b key={s.quantas}>{s.quantas}</b></button>; }
