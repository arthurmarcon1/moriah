'use client';
import { useRef, useTransition } from 'react';
import { avancarPedido, cancelarPedido } from '@/app/painel/acoes';
import { useFala } from './Fala';
export function AcoesPedido({ id, status, retirada, numero }: { id: string; status: string; retirada: boolean; numero: number }) {
  const [indo, comecar] = useTransition(), { falar, fala } = useFala(), janela = useRef<HTMLDialogElement>(null);
  const rotulo = { pago: 'Marcar como separado', separado: retirada ? 'Pronto para retirada' : 'Marcar como enviado', enviado: 'Marcar como entregue' }[status];
  const cancelar = (devolver: boolean) => comecar(async () => { janela.current?.close(); const r = await cancelarPedido(id, devolver); if (!r.ok) falar(r.erro); });
  return <div style={{ justifyContent: 'flex-start', marginTop: 10 }}>
    {rotulo && <button className="bt" disabled={indo} onClick={() => comecar(async () => { const r = await avancarPedido(id, status); if (!r.ok) falar(r.erro); })}>{rotulo}</button>}
    <button className="txt" disabled={indo} onClick={() => janela.current?.showModal()}>Cancelar pedido</button>
    <dialog ref={janela} style={{ margin: 'auto', borderRadius: 8, padding: 22, width: 'min(420px,calc(100vw - 24px))' }} aria-label={`Cancelar pedido ${numero}`}><h3>Cancelar pedido {numero}?</h3><p style={{ margin: '12px 0 18px', fontWeight: 400 }}>O dinheiro não volta sozinho: devolva pelo aplicativo do meio de pagamento.</p>
      {status !== 'pago_sem_estoque' && <button className="bt cheio" onClick={() => cancelar(true)}>Cancelar e devolver ao estoque</button>}<button className="bt linha cheio" style={{ marginTop: 10 }} onClick={() => cancelar(false)}>Cancelar sem mexer no estoque</button><button className="txt cheio" onClick={() => janela.current?.close()}>Voltar</button></dialog>{fala}</div>;
}
