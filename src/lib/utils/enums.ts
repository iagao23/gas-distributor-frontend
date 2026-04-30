import type { StatusPedido, TipoBotijao, CanalPedido, FormaPagamento } from "@/types/pedido";
import type { TipoMovimentacao } from "@/types/estoque";

type BadgeTone = "gray" | "green" | "yellow" | "blue" | "red" | "purple" | "orange";

export function statusPedidoLabel(s: StatusPedido): string {
  const map: Record<StatusPedido, string> = {
    Recebido: "Recebido",
    Confirmado: "Confirmado",
    EmRota: "Em Rota",
    Entregue: "Entregue",
    Cancelado: "Cancelado",
  };
  return map[s] ?? s;
}

export function statusPedidoTone(s: StatusPedido): BadgeTone {
  const map: Record<StatusPedido, BadgeTone> = {
    Recebido: "gray",
    Confirmado: "yellow",
    EmRota: "blue",
    Entregue: "green",
    Cancelado: "red",
  };
  return map[s] ?? "gray";
}

export function tipoBotijaoLabel(t: TipoBotijao): string {
  const map: Record<TipoBotijao, string> = {
    P13: "P13 (13 kg)",
    P20: "P20 (20 kg)",
    P45: "P45 (45 kg)",
  };
  return map[t] ?? t;
}

export function canalLabel(c: CanalPedido): string {
  const map: Record<CanalPedido, string> = {
    WhatsApp: "WhatsApp",
    Web: "Web",
    Telefone: "Telefone",
  };
  return map[c] ?? c;
}

export function formaPagamentoLabel(f: FormaPagamento): string {
  const map: Record<FormaPagamento, string> = {
    Dinheiro: "Dinheiro",
    Pix: "Pix",
    Cartao: "Cartão",
  };
  return map[f] ?? f;
}

export function tipoMovimentacaoLabel(t: TipoMovimentacao): string {
  const map: Record<TipoMovimentacao, string> = {
    EntradaCheia: "Entrada Cheia",
    SaidaCheia: "Saída Cheia",
    RetornoVazia: "Retorno Vazia",
    SaidaVazia: "Saída Vazia",
  };
  return map[t] ?? t;
}

export function tipoMovimentacaoTone(t: TipoMovimentacao): BadgeTone {
  const map: Record<TipoMovimentacao, BadgeTone> = {
    EntradaCheia: "green",
    SaidaCheia: "blue",
    RetornoVazia: "orange",
    SaidaVazia: "gray",
  };
  return map[t] ?? "gray";
}
