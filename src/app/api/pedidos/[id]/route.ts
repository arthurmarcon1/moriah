import { bancoServidor } from '@/lib/banco';
import { ehCodigo } from '@/lib/pedidos';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ehCodigo(id)) return Response.json({}, { status: 404 });
  const { data } = await bancoServidor().from('pedidos').select('status').eq('id', id).maybeSingle();
  return data ? Response.json(data, { headers: { 'cache-control': 'no-store' } }) : Response.json({}, { status: 404 });
}
