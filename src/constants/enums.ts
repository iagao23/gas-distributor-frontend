import type { StatusPedido, CanalPedido, FormaPagamento, TipoBotijao } from "@/types/pedido";
import type { TipoMovimentacao } from "@/types/estoque";
import type { PerfilUsuario } from "@/types/auth";

export const STATUS_PEDIDO: { value: StatusPedido; label: string }[] = [
  { value: "Recebido", label: "Recebido" },
  { value: "Confirmado", label: "Confirmado" },
  { value: "EmRota", label: "Em Rota" },
  { value: "Entregue", label: "Entregue" },
  { value: "Cancelado", label: "Cancelado" },
];

export const CANAL_PEDIDO: { value: CanalPedido; label: string }[] = [
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Web", label: "Web" },
  { value: "Telefone", label: "Telefone" },
];

export const FORMA_PAGAMENTO: { value: FormaPagamento; label: string }[] = [
  { value: "Dinheiro", label: "Dinheiro" },
  { value: "Pix", label: "Pix" },
  { value: "Cartao", label: "Cartão" },
];

export const TIPO_BOTIJAO: { value: TipoBotijao; label: string }[] = [
  { value: "P13", label: "P13 (13 kg)" },
  { value: "P20", label: "P20 (20 kg)" },
  { value: "P45", label: "P45 (45 kg)" },
];

export const TIPO_MOVIMENTACAO: { value: TipoMovimentacao; label: string }[] = [
  { value: "EntradaCheia", label: "Entrada Cheia (fornecedor)" },
  { value: "SaidaCheia", label: "Saída Cheia (entrega)" },
  { value: "RetornoVazia", label: "Retorno Vazia (cliente)" },
  { value: "SaidaVazia", label: "Saída Vazia (fornecedor)" },
];

export const PERFIL_USUARIO: { value: PerfilUsuario; label: string }[] = [
  { value: "Admin", label: "Administrador" },
  { value: "Operador", label: "Operador" },
  { value: "Entregador", label: "Entregador" },
];
