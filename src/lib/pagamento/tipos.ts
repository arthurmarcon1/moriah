export type DadosPagamento = { pedidoId: string; numero: number; itens: { titulo: string; centavos: number }[]; cliente: { nome: string; email: string }; expiraEm: string };
export type Pagamento = { id: string; aprovado: boolean; situacao: string; centavos: number; pedidoId: string | null };
export interface Provedor {
  /** Cria a cobrança e devolve o endereço da página segura de pagamento. */
  criarPagamento(d: DadosPagamento): Promise<string>;
  /** Consulta a verdade no provedor. Nunca use os dados do aviso. */
  consultarPagamento(id: string): Promise<Pagamento | null>;
  /** Confere a assinatura e devolve o id do pagamento; "ignorar" para avisos de outro assunto. */
  validarAviso(req: Request): Promise<{ valido: false } | { valido: true; pagamentoId: string | null }>;
}
