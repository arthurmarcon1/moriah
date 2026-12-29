// Dados públicos da loja. null = a cliente ainda não confirmou; o site mostra um marcador visível no lugar.
export const LOJA = {
  nome: 'Moriah',
  lema: 'Elegância com propósito',
  cidade: 'Santa Maria, RS',
  whatsapp: 'https://wa.link/ci8373',
  instagram: 'https://www.instagram.com/moriah.brasil/',
  razaoSocial: null as string | null,
  cnpj: null as string | null,
  endereco: null as string | null,
  horario: null as string | null,
  telefone: null as string | null,
  email: null as string | null,
  prazoEntrega: null as string | null,
  regrasTroca: null as string | null,
};
export const CATEGORIAS = ['Vestidos', 'Saias', 'Blusas', 'Calças e conjuntos', 'Calçados', 'Para eles'];
export const MINUTOS_RESERVA = 30;
export const brl = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const dataHora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
export const urlSite = () => (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
/** Só vira true no lançamento. Até lá, o site pede para não aparecer no Google. */
export const publicada = () => process.env.LOJA_PUBLICADA === '1';
export const SITUACAO: Record<string, string> = { aguardando_pagamento: 'Aguardando pagamento', pago: 'Pago', separado: 'Separado', enviado: 'Enviado', entregue: 'Entregue', expirado: 'Prazo encerrado', cancelado: 'Cancelado', pago_sem_estoque: 'Pago sem estoque' };
export const situacao = (status: string, entrega: string) => status === 'enviado' && entrega === 'retirada' ? 'Pronto para retirada' : SITUACAO[status] ?? status;
