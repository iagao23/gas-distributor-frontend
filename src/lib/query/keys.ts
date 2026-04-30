import type { ListClientesQuery } from "@/types/cliente";
import type { ListPedidosQuery } from "@/types/pedido";
import type { ListMovimentacoesQuery } from "@/types/estoque";

export const queryKeys = {
  clientes: {
    all: ["clientes"] as const,
    list: (q: ListClientesQuery) => ["clientes", "list", q] as const,
    detail: (id: string) => ["clientes", "detail", id] as const,
    telefone: (tel: string) => ["clientes", "telefone", tel] as const,
  },
  pedidos: {
    all: ["pedidos"] as const,
    list: (q: ListPedidosQuery) => ["pedidos", "list", q] as const,
    hoje: ["pedidos", "hoje"] as const,
    detail: (id: string) => ["pedidos", "detail", id] as const,
  },
  estoque: {
    all: ["estoque"] as const,
    atual: ["estoque", "atual"] as const,
    movimentacoes: (q: ListMovimentacoesQuery) =>
      ["estoque", "movimentacoes", q] as const,
  },
  entregadores: {
    all: ["entregadores"] as const,
    list: (somenteAtivos: boolean) =>
      ["entregadores", "list", somenteAtivos] as const,
    detail: (id: string) => ["entregadores", "detail", id] as const,
  },
};
