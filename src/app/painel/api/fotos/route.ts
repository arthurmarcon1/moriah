import sharp from 'sharp';
import { bancoServidor, dados } from '@/lib/banco';
import { usuarioPainel } from '@/lib/painel';
import { ehCodigo } from '@/lib/pedidos';
import { renovarVitrine } from '@/lib/vitrine';

export async function POST(req: Request) {
  if (!await usuarioPainel()) return Response.json({ erro: 'Entre de novo no painel.' }, { status: 401 });
  const produto = new URL(req.url).searchParams.get('produto') ?? '';
  if (!ehCodigo(produto)) return Response.json({ erro: 'Peça inválida.' }, { status: 400 });
  if (Number(req.headers.get('content-length')) > 4_400_000) return Response.json({ erro: 'Foto muito grande.' }, { status: 413 });
  let imagem: { data: Buffer; info: { width: number; height: number } };
  // Refazer a imagem garante que é foto de verdade e apaga a localização gravada pelo celular.
  try { imagem = await sharp(await req.arrayBuffer(), { limitInputPixels: 60_000_000 }).rotate().resize({ width: 1600, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true }); }
  catch { return Response.json({ erro: 'Este arquivo não é uma foto que conseguimos abrir.' }, { status: 415 }); }
  try {
    const db = bancoServidor(), p = dados(await db.from('produtos').select('nome,fotos(ordem)').eq('id', produto).single());
    if (p.fotos.length >= 8) return Response.json({ erro: 'Cada peça pode ter até 8 fotos.' }, { status: 409 });
    const caminho = `${produto}/${crypto.randomUUID()}.webp`;
    const { error } = await db.storage.from('pecas').upload(caminho, imagem.data, { contentType: 'image/webp', cacheControl: '31536000' });
    if (error) throw error;
    dados(await db.from('fotos').insert({ produto_id: produto, caminho, largura: imagem.info.width, altura: imagem.info.height, alt: p.nome, ordem: Math.max(-1, ...p.fotos.map(f => f.ordem)) + 1 }).select('id'));
    renovarVitrine();
    return Response.json({ ok: true });
  } catch (e) { console.error('Falha ao guardar foto', e instanceof Error ? e.message : e); return Response.json({ erro: 'Não conseguimos guardar a foto. Tente de novo.' }, { status: 503 }); }
}
