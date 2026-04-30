"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { estoqueApi } from "@/lib/api/estoque.api";
import { queryKeys } from "@/lib/query/keys";
import { ApiError } from "@/types/api";
import type { RegistrarMovimentacaoDto, ListMovimentacoesQuery } from "@/types/estoque";

export function useEstoque() {
  return useQuery({
    queryKey: queryKeys.estoque.atual,
    queryFn: () => estoqueApi.estoqueAtual(),
  });
}

export function useMovimentacoes(query: ListMovimentacoesQuery = {}) {
  return useQuery({
    queryKey: queryKeys.estoque.movimentacoes(query),
    queryFn: () => estoqueApi.listarMovimentacoes(query),
  });
}

export function useRegistrarMovimentacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: RegistrarMovimentacaoDto) =>
      estoqueApi.registrarMovimentacao(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.estoque.all });
      toast.success("Movimentação registrada!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao registrar movimentação";
      toast.error(msg);
    },
  });
}
