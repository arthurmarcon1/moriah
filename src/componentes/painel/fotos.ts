/** Diminui a foto no próprio celular antes de enviar: gasta menos dados e cabe no limite do servidor. */
async function diminuir(f: File): Promise<Blob> {
  try {
    const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')?.drawImage(b, 0, 0, c.width, c.height); b.close();
    return await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', 0.88)) ?? f;
  } catch { return f; }
}
export async function enviarFotos(produto: string, arquivos: File[]): Promise<string | null> {
  for (const a of arquivos) {
    const r = await fetch(`/painel/api/fotos?produto=${produto}`, { method: 'POST', body: await diminuir(a) }).catch(() => null);
    if (!r?.ok) return (await r?.json().catch(() => null))?.erro ?? 'A foto não foi enviada. Confira a internet e tente de novo.';
  }
  return null;
}
export const paraCentavos = (t: string) => { const n = Number(t.trim().replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) : 0; };
export const paraTexto = (c: number) => (c / 100).toFixed(2).replace('.', ',');
