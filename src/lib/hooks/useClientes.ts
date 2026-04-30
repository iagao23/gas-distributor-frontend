"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clientesApi } from "@/lib/api/clientes.api";
import { queryKeys } from "@/lib/query/keys";
import { ApiError } from "@/types/api";
import type { ListClientesQuery, CriarClienteDto, AtualizarClienteDto } from "@/types/cliente";

export function useClientes(query: ListClientesQuery = {}) {
  return useQuery({
    queryKey: queryKeys.clientes.list(query),
    queryFn: () => clientesApi.list(query),
  });
}

export function useCliente(id: string) {
  return useQuery({
    queryKey: queryKeys.clientes.detail(id),
    queryFn: () => clientesApi.getById(id),
    enabled: !!id,
  });
}

export function useClientePorTelefone(telefone: string) {
  return useQuery({
    queryKey: queryKeys.clientes.telefone(telefone),
    queryFn: () => clientesApi.getByTelefone(telefone),
    enabled: false,
    retry: false,
  });
}

export function useCriarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CriarClienteDto) => clientesApi.criar(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.clientes.all });
      toast.success("Cliente cadastrado com sucesso!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao cadastrar cliente";
      toast.error(msg);
    },
  });
}

export function useAtualizarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AtualizarClienteDto }) =>
      clientesApi.atualizar(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.clientes.all });
      toast.success("Cliente atualizado com sucesso!");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao atualizar cliente";
      toast.error(msg);
    },
  });
}

export function useDesativarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientesApi.desativar(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.clientes.all });
      toast.success("Cliente desativado.");
    },
    onError: (e: unknown) => {
      const msg = e instanceof ApiError ? e.message : "Erro ao desativar cliente";
      toast.error(msg);
    },
  });
}
