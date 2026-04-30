import api from "./client";
import { unwrap } from "./unwrap";
import type {
  ClienteDto,
  CriarClienteDto,
  AtualizarClienteDto,
  ListClientesQuery,
} from "@/types/cliente";
import type { PagedResult } from "@/types/api";

export const clientesApi = {
  list: (query: ListClientesQuery = {}) =>
    unwrap<PagedResult<ClienteDto>>(
      api.get("/api/clientes", { params: query })
    ),

  getById: (id: string) =>
    unwrap<ClienteDto>(api.get(`/api/clientes/${id}`)),

  getByTelefone: (telefone: string) =>
    unwrap<ClienteDto>(api.get(`/api/clientes/telefone/${telefone}`)),

  criar: (dto: CriarClienteDto) =>
    unwrap<ClienteDto>(api.post("/api/clientes", dto)),

  atualizar: (id: string, dto: AtualizarClienteDto) =>
    unwrap<ClienteDto>(api.put(`/api/clientes/${id}`, dto)),

  desativar: (id: string) =>
    unwrap<void>(api.delete(`/api/clientes/${id}`)),
};
