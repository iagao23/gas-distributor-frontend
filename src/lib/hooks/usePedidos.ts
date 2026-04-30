"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { pedidosApi } from "@/lib/api/pedidos.api";
import { queryKeys } from "@/lib/query/keys";
import { ApiError } from "@/types/api";
import type {
  ListPedidosQuery,
  CriarPedidoDto,
  AtualizarStatusPedidoDto,
  AtribuirEntregadorDto,
} from "@/types/pedido";

export function usePedidos(query: ListPedidosQuery = {}) {
  return useQuery({
    queryKey: queryKeys.pedidos.list(query),
    queryFn: () => pedidosApi.list(query),
  });
}

export function usePedidosHoje() {
  return useQuery({
    queryKey: queryKeys.pedidos.hoje,
    queryFn: () => pedidosApi.hoje(),
  });
}

export function usePedido(id: string) {
  return useQuery({
    queryKey: queryKeys.pedidos.detail(id),
    queryFn: () => pedidosApi.getById(id),
    enabled: !!id,
  });
}

export function useCriarPedido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CriarPedidoDto) => pedidosApi.criar(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.pedidos.all });
      toast.success("Pedido criado com sucesso!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao criar pedido";
      toast.error(msg);
    },
  });
}

export function useAtualizarStatusPedido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AtualizarStatusPedidoDto }) =>
      pedidosApi.atualizarStatus(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.pedidos.all });
      qc.invalidateQueries({ queryKey: queryKeys.estoque.all });
      toast.success("Status atualizado!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao atualizar status";
      toast.error(msg);
    },
  });
}

export function useAtribuirEntregador() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AtribuirEntregadorDto }) =>
      pedidosApi.atribuirEntregador(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.pedidos.all });
      toast.success("Entregador atribuído!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao atribuir entregador";
      toast.error(msg);
    },
  });
}
