'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
/** Pergunta ao servidor até o webhook confirmar. Não confirma nada por conta própria. */
export function Acompanhar({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(async () => { if (document.hidden) return; if (++n > 450) { clearInterval(t); return; } const r = await fetch(`/api/pedidos/${id}`).then(x => x.json()).catch(() => null); if (r?.status && r.status !== status) router.refresh(); }, 4000);
    return () => clearInterval(t);
  }, [id, status, router]);
  return <p className="nota" role="status">Esta página se atualiza sozinha assim que o pagamento for confirmado.</p>;
}
