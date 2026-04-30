"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { entregadoresApi } from "@/lib/api/entregadores.api";
import { queryKeys } from "@/lib/query/keys";
import { ApiError } from "@/types/api";
import type { CriarEntregadorDto, AtualizarEntregadorDto } from "@/types/entregador";

export function useEntregadores(somenteAtivos = true) {
  return useQuery({
    queryKey: queryKeys.entregadores.list(somenteAtivos),
    queryFn: () => entregadoresApi.list(somenteAtivos),
  });
}

export function useEntregador(id: string) {
  return useQuery({
    queryKey: queryKeys.entregadores.detail(id),
    queryFn: () => entregadoresApi.getById(id),
    enabled: !!id,
  });
}

export function useCriarEntregador() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CriarEntregadorDto) => entregadoresApi.criar(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.entregadores.all });
      toast.success("Entregador cadastrado com sucesso!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao cadastrar entregador";
      toast.error(msg);
    },
  });
}

export function useAtualizarEntregador() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AtualizarEntregadorDto }) =>
      entregadoresApi.atualizar(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.entregadores.all });
      toast.success("Entregador atualizado com sucesso!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao atualizar entregador";
      toast.error(msg);
    },
  });
}

export function useDesativarEntregador() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => entregadoresApi.desativar(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.entregadores.all });
      toast.success("Entregador desativado.");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao desativar entregador";
      toast.error(msg);
    },
  });
}
