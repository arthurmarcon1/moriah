import type { Tamanho } from '@/lib/vitrine';
export function Tamanhos({ lista, escolhido, escolher, rotulo = 'Tamanho' }: { lista: Tamanho[]; escolhido: string; escolher: (id: string) => void; rotulo?: string }) {
  return <div className="tams" role="group" aria-label={rotulo}>{lista.map(t => <button type="button" key={t.id} aria-pressed={escolhido === t.id} disabled={t.livre < 1} aria-label={[t.tamanho, t.cor, t.livre < 1 && 'esgotado'].filter(Boolean).join(' ')} onClick={() => escolher(t.id)}>{[t.tamanho, t.cor].filter(Boolean).join(' ')}</button>)}</div>;
}
