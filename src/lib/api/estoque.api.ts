import api from "./client";
import { unwrap } from "./unwrap";
import type {
  EstoqueDto,
  MovimentacaoDto,
  RegistrarMovimentacaoDto,
  ListMovimentacoesQuery,
} from "@/types/estoque";
import type { PagedResult } from "@/types/api";

export const estoqueApi = {
  estoqueAtual: () =>
    unwrap<EstoqueDto[]>(api.get("/api/estoque")),

  registrarMovimentacao: (dto: RegistrarMovimentacaoDto) =>
    unwrap<MovimentacaoDto>(api.post("/api/estoque/movimentacao", dto)),

  listarMovimentacoes: (query: ListMovimentacoesQuery = {}) =>
    unwrap<PagedResult<MovimentacaoDto>>(
      api.get("/api/estoque/movimentacoes", { params: query })
    ),
};
