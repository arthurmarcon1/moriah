import Image from 'next/image';
import Link from 'next/link';
import { bancoServidor, dados } from '@/lib/banco';
import { brl } from '@/lib/loja';
import { exigirPainel } from '@/lib/painel';
import { urlFoto } from '@/lib/vitrine';
export default async function Pecas() {
  await exigirPainel(); const l = dados(await bancoServidor().from('produtos').select('id,nome,categoria,preco_centavos,ativo,preco_exemplo,fotos(caminho,ordem)').order('criado_em', { ascending: false }));
  return <><Link className="bt" href="/painel/pecas/nova">Cadastrar peça</Link><div style={{ marginTop: 14 }}>{l.map(p => { const f = [...p.fotos].sort((a, b) => a.ordem - b.ordem)[0]; return <Link className="linhaP" style={{ textDecoration: 'none' }} key={p.id} href={`/painel/pecas/${p.id}`}>{f ? <Image src={urlFoto(f.caminho)} alt="" width={48} height={60} /> : <span />}<div><b>{p.nome}</b><br /><span className="nota">{p.categoria}, {brl(p.preco_centavos)}</span> <span className={`tag ${p.ativo ? 'on' : ''}`}>{p.ativo ? 'Na vitrine' : 'Pausada'}</span> {p.preco_exemplo && <span className="tag ex">Preço de exemplo</span>}</div></Link>; })}</div></>;
}
