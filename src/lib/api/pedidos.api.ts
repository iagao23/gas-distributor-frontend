import api from "./client";
import { unwrap } from "./unwrap";
import type {
  PedidoDto,
  CriarPedidoDto,
  AtualizarStatusPedidoDto,
  AtribuirEntregadorDto,
  ListPedidosQuery,
} from "@/types/pedido";
import type { PagedResult } from "@/types/api";

export const pedidosApi = {
  list: (query: ListPedidosQuery = {}) =>
    unwrap<PagedResult<PedidoDto>>(
      api.get("/api/pedidos", { params: query })
    ),

  hoje: () =>
    unwrap<PedidoDto[]>(api.get("/api/pedidos/hoje")),

  getById: (id: string) =>
    unwrap<PedidoDto>(api.get(`/api/pedidos/${id}`)),

  criar: (dto: CriarPedidoDto) =>
    unwrap<PedidoDto>(api.post("/api/pedidos", dto)),

  atualizarStatus: (id: string, dto: AtualizarStatusPedidoDto) =>
    unwrap<PedidoDto>(api.patch(`/api/pedidos/${id}/status`, dto)),

  atribuirEntregador: (id: string, dto: AtribuirEntregadorDto) =>
    unwrap<PedidoDto>(api.patch(`/api/pedidos/${id}/entregador`, dto)),
};
