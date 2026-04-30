import type { TipoBotijao } from "./pedido";

export type TipoMovimentacao = "EntradaCheia" | "SaidaCheia" | "RetornoVazia" | "SaidaVazia";

export interface EstoqueDto {
  id: string;
  tipoBotijao: TipoBotijao;
  quantidadeCheia: number;
  quantidadeVazia: number;
  quantidadeReserva: number;
  ultimaAtualizacao: string;
}

export interface MovimentacaoDto {
  id: string;
  tipoBotijao: TipoBotijao;
  tipo: TipoMovimentacao;
  quantidade: number;
  observacao?: string | null;
  criadoEm: string;
  usuarioNome: string;
}

export interface RegistrarMovimentacaoDto {
  tipoBotijao: TipoBotijao;
  tipo: TipoMovimentacao;
  quantidade: number;
  observacao?: string;
}

export interface ListMovimentacoesQuery {
  tipo?: TipoMovimentacao;
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  pageSize?: number;
}
