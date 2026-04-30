export type StatusPedido = "Recebido" | "Confirmado" | "EmRota" | "Entregue" | "Cancelado";
export type CanalPedido = "WhatsApp" | "Web" | "Telefone";
export type FormaPagamento = "Dinheiro" | "Pix" | "Cartao";
export type TipoBotijao = "P13" | "P20" | "P45";

export interface PedidoDto {
  id: string;
  clienteId: string;
  clienteNome: string;
  clienteTelefone: string;
  entregadorId?: string | null;
  entregadorNome?: string | null;
  status: StatusPedido;
  canal: CanalPedido;
  quantidadeBotijoes: number;
  tipoBotijao: TipoBotijao;
  valorTotal: number;
  formaPagamento: FormaPagamento;
  pago: boolean;
  observacoes?: string | null;
  dataEntregaPrevista?: string | null;
  dataEntregaRealizada?: string | null;
  criadoEm: string;
}

export interface CriarPedidoDto {
  clienteId: string;
  dataEntregaPrevista?: string;
  canal: CanalPedido;
  quantidadeBotijoes: number;
  tipoBotijao: TipoBotijao;
  valorTotal: number;
  formaPagamento: FormaPagamento;
  observacoes?: string;
}

export interface AtualizarStatusPedidoDto {
  status: StatusPedido;
  pago?: boolean;
}

export interface AtribuirEntregadorDto {
  entregadorId: string;
}

export interface ListPedidosQuery {
  status?: StatusPedido;
  dataInicio?: string;
  dataFim?: string;
  clienteId?: string;
  canal?: CanalPedido;
  page?: number;
  pageSize?: number;
}
