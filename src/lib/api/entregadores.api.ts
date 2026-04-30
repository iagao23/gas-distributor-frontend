import api from "./client";
import { unwrap } from "./unwrap";
import type {
  EntregadorDto,
  CriarEntregadorDto,
  AtualizarEntregadorDto,
} from "@/types/entregador";

export const entregadoresApi = {
  list: (somenteAtivos = true) =>
    unwrap<EntregadorDto[]>(
      api.get("/api/entregadores", { params: { somenteAtivos } })
    ),

  getById: (id: string) =>
    unwrap<EntregadorDto>(api.get(`/api/entregadores/${id}`)),

  criar: (dto: CriarEntregadorDto) =>
    unwrap<EntregadorDto>(api.post("/api/entregadores", dto)),

  atualizar: (id: string, dto: AtualizarEntregadorDto) =>
    unwrap<EntregadorDto>(api.put(`/api/entregadores/${id}`, dto)),

  desativar: (id: string) =>
    unwrap<void>(api.delete(`/api/entregadores/${id}`)),
};
