// Gerado por scripts/gerar-tipos.mjs. Não edite à mão.
export type Json = string | number | boolean | null | { [k: string]: Json | undefined } | Json[];
export type Database = {
  public: {
    Tables: {
      avisos: {
        Row: { id: string; pedido_id: string; tipo: string; detalhe: string; tentativas: number; proxima_em: string; enviado_em: string | null; erro: string | null; criado_em: string };
        Insert: { id?: string; pedido_id: string; tipo: string; detalhe?: string; tentativas?: number; proxima_em?: string; enviado_em?: string | null; erro?: string | null; criado_em?: string };
        Update: { id?: string; pedido_id?: string; tipo?: string; detalhe?: string; tentativas?: number; proxima_em?: string; enviado_em?: string | null; erro?: string | null; criado_em?: string };
        Relationships: [{ foreignKeyName: 'avisos_pedido_id_fkey'; columns: ['pedido_id']; isOneToOne: false; referencedRelation: 'pedidos'; referencedColumns: ['id'] }];
      };
      entregas: {
        Row: { id: string; nome: string; preco_centavos: number; ativo: boolean };
        Insert: { id: string; nome: string; preco_centavos: number; ativo?: boolean };
        Update: { id?: string; nome?: string; preco_centavos?: number; ativo?: boolean };
        Relationships: [];
      };
      fotos: {
        Row: { id: string; produto_id: string; caminho: string; alt: string; ordem: number; largura: number | null; altura: number | null };
        Insert: { id?: string; produto_id: string; caminho: string; alt?: string; ordem?: number; largura?: number | null; altura?: number | null };
        Update: { id?: string; produto_id?: string; caminho?: string; alt?: string; ordem?: number; largura?: number | null; altura?: number | null };
        Relationships: [{ foreignKeyName: 'fotos_produto_id_fkey'; columns: ['produto_id']; isOneToOne: false; referencedRelation: 'produtos'; referencedColumns: ['id'] }];
      };
      kit_opcoes: {
        Row: { kit_id: string; grupo: number; produto_id: string };
        Insert: { kit_id: string; grupo: number; produto_id: string };
        Update: { kit_id?: string; grupo?: number; produto_id?: string };
        Relationships: [{ foreignKeyName: 'kit_opcoes_kit_id_fkey'; columns: ['kit_id']; isOneToOne: false; referencedRelation: 'kits'; referencedColumns: ['id'] }, { foreignKeyName: 'kit_opcoes_produto_id_fkey'; columns: ['produto_id']; isOneToOne: false; referencedRelation: 'produtos'; referencedColumns: ['id'] }];
      };
      kits: {
        Row: { id: string; nome: string; preco_centavos: number; ativo: boolean };
        Insert: { id?: string; nome: string; preco_centavos: number; ativo?: boolean };
        Update: { id?: string; nome?: string; preco_centavos?: number; ativo?: boolean };
        Relationships: [];
      };
      movimentos_estoque: {
        Row: { id: number; variacao_id: string; delta: number; motivo: string; pedido_id: string | null; criado_em: string };
        Insert: { id?: number; variacao_id: string; delta: number; motivo: string; pedido_id?: string | null; criado_em?: string };
        Update: { id?: number; variacao_id?: string; delta?: number; motivo?: string; pedido_id?: string | null; criado_em?: string };
        Relationships: [{ foreignKeyName: 'movimentos_estoque_pedido_id_fkey'; columns: ['pedido_id']; isOneToOne: false; referencedRelation: 'pedidos'; referencedColumns: ['id'] }, { foreignKeyName: 'movimentos_estoque_variacao_id_fkey'; columns: ['variacao_id']; isOneToOne: false; referencedRelation: 'variacoes'; referencedColumns: ['id'] }];
      };
      pedido_itens: {
        Row: { id: string; pedido_id: string; variacao_id: string; kit_id: string | null; descricao: string; qtd: number; valor_centavos: number };
        Insert: { id?: string; pedido_id: string; variacao_id: string; kit_id?: string | null; descricao: string; qtd: number; valor_centavos: number };
        Update: { id?: string; pedido_id?: string; variacao_id?: string; kit_id?: string | null; descricao?: string; qtd?: number; valor_centavos?: number };
        Relationships: [{ foreignKeyName: 'pedido_itens_kit_id_fkey'; columns: ['kit_id']; isOneToOne: false; referencedRelation: 'kits'; referencedColumns: ['id'] }, { foreignKeyName: 'pedido_itens_pedido_id_fkey'; columns: ['pedido_id']; isOneToOne: false; referencedRelation: 'pedidos'; referencedColumns: ['id'] }, { foreignKeyName: 'pedido_itens_variacao_id_fkey'; columns: ['variacao_id']; isOneToOne: false; referencedRelation: 'variacoes'; referencedColumns: ['id'] }];
      };
      pedidos: {
        Row: { id: string; numero: number; status: string; cliente_nome: string; cliente_email: string; cliente_telefone: string | null; entrega_id: string; endereco: Json | null; frete_centavos: number; total_centavos: number; pagamento_id: string | null; expira_em: string; criado_em: string; pago_em: string | null; pagamento_link: string | null };
        Insert: { id?: string; numero?: number; status?: string; cliente_nome: string; cliente_email: string; cliente_telefone?: string | null; entrega_id: string; endereco?: Json | null; frete_centavos: number; total_centavos: number; pagamento_id?: string | null; expira_em: string; criado_em?: string; pago_em?: string | null; pagamento_link?: string | null };
        Update: { id?: string; numero?: number; status?: string; cliente_nome?: string; cliente_email?: string; cliente_telefone?: string | null; entrega_id?: string; endereco?: Json | null; frete_centavos?: number; total_centavos?: number; pagamento_id?: string | null; expira_em?: string; criado_em?: string; pago_em?: string | null; pagamento_link?: string | null };
        Relationships: [{ foreignKeyName: 'pedidos_entrega_id_fkey'; columns: ['entrega_id']; isOneToOne: false; referencedRelation: 'entregas'; referencedColumns: ['id'] }];
      };
      produtos: {
        Row: { id: string; slug: string; nome: string; categoria: string; descricao: string; preco_centavos: number; ativo: boolean; criado_em: string; preco_exemplo: boolean };
        Insert: { id?: string; slug: string; nome: string; categoria: string; descricao?: string; preco_centavos: number; ativo?: boolean; criado_em?: string; preco_exemplo?: boolean };
        Update: { id?: string; slug?: string; nome?: string; categoria?: string; descricao?: string; preco_centavos?: number; ativo?: boolean; criado_em?: string; preco_exemplo?: boolean };
        Relationships: [];
      };
      tentativas: {
        Row: { id: number; chave: string; criado_em: string };
        Insert: { id?: number; chave: string; criado_em?: string };
        Update: { id?: number; chave?: string; criado_em?: string };
        Relationships: [];
      };
      variacoes: {
        Row: { id: string; produto_id: string; tamanho: string; cor: string; sku: string | null; estoque: number; reservado: number };
        Insert: { id?: string; produto_id: string; tamanho: string; cor?: string; sku?: string | null; estoque?: number; reservado?: number };
        Update: { id?: string; produto_id?: string; tamanho?: string; cor?: string; sku?: string | null; estoque?: number; reservado?: number };
        Relationships: [{ foreignKeyName: 'variacoes_produto_id_fkey'; columns: ['produto_id']; isOneToOne: false; referencedRelation: 'produtos'; referencedColumns: ['id'] }];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      criar_pedido: { Args: { p_itens: Json; p_kits: Json; p_cliente: Json; p_entrega: string; p_endereco: Json; p_minutos?: number }; Returns: { pedido_id: string; pedido_numero: number; total: number }[] };
      criar_pedido_em_ordem: { Args: { p_itens: Json; p_kits: Json; p_cliente: Json; p_entrega: string; p_endereco: Json; p_minutos?: number }; Returns: { pedido_id: string; pedido_numero: number; total: number }[] };
      confirmar_pagamento: { Args: { p_pedido: string; p_pagamento: string; p_valor: number }; Returns: string };
      liberar_expirados: { Args: Record<PropertyKey, never>; Returns: number };
      mover_estoque: { Args: { p_variacao: string; p_delta: number; p_motivo: string }; Returns: number };
      registrar_tentativa: { Args: { p_chave: string; p_max: number; p_minutos: number }; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
