"use client";

import { useState } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import {
  useClientes,
  useCriarCliente,
  useAtualizarCliente,
  useDesativarCliente,
} from "@/lib/hooks/useClientes";
import { ClienteForm } from "@/components/features/clientes/ClienteForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatTelefone } from "@/lib/utils/format";
import type { ClienteDto, CriarClienteDto, AtualizarClienteDto } from "@/types/cliente";

export default function ClientesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState({ nome: "", page: 1, pageSize: 20 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<ClienteDto | undefined>();

  const { data, isLoading } = useClientes(query);
  const criar = useCriarCliente();
  const atualizar = useAtualizarCliente();
  const desativar = useDesativarCliente();

  function handleSearch() {
    setPage(1);
    setQuery({ nome: search, page: 1, pageSize: 20 });
  }

  function handlePageChange(p: number) {
    setPage(p);
    setQuery((prev) => ({ ...prev, page: p }));
  }

  function openCreate() {
    setEditingCliente(undefined);
    setModalOpen(true);
  }

  function openEdit(c: ClienteDto) {
    setEditingCliente(c);
    setModalOpen(true);
  }

  async function handleSubmit(dto: CriarClienteDto) {
    if (editingCliente) {
      await atualizar.mutateAsync({ id: editingCliente.id, dto: dto as AtualizarClienteDto });
    } else {
      await criar.mutateAsync(dto);
    }
    setModalOpen(false);
  }

  async function handleDesativar(id: string) {
    if (!window.confirm("Desativar este cliente? O histórico de pedidos será mantido.")) return;
    await desativar.mutateAsync(id);
  }

  const isFormLoading = criar.isPending || atualizar.isPending;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Clientes</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {data?.totalCount ?? 0} cliente{data?.totalCount !== 1 ? "s" : ""} cadastrados
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Novo cliente
        </Button>
      </div>

      {/* Busca */}
      <div className="flex gap-2">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Buscar por nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button variant="secondary" onClick={handleSearch}>
          <Search className="h-4 w-4" /> Buscar
        </Button>
      </div>

      {/* Tabela */}
      <Table>
        <THead>
          <tr>
            <TH>Nome</TH>
            <TH>Telefone</TH>
            <TH>Bairro</TH>
            <TH>Cidade</TH>
            <TH>Status</TH>
            <TH className="text-right">Ações</TH>
          </tr>
        </THead>
        <TBody>
          {isLoading ? (
            <TableSkeleton rows={6} />
          ) : !data || data.items.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState
                  title="Nenhum cliente encontrado"
                  description="Cadastre o primeiro cliente"
                  action={<Button size="sm" onClick={openCreate}>Novo cliente</Button>}
                />
              </td>
            </tr>
          ) : (
            data.items.map((c) => (
              <TR key={c.id}>
                <TD className="font-medium text-slate-800">{c.nome}</TD>
                <TD>{formatTelefone(c.telefone)}</TD>
                <TD>{c.bairro}</TD>
                <TD>{c.cidade}</TD>
                <TD>
                  <Badge tone={c.ativo ? "green" : "gray"}>
                    {c.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(c)}
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {c.ativo && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDesativar(c.id)}
                        aria-label="Desativar"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TD>
              </TR>
            ))
          )}
        </TBody>
      </Table>

      {data && data.totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          totalCount={data.totalCount}
          pageSize={20}
          onPageChange={handlePageChange}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCliente ? "Editar cliente" : "Novo cliente"}
      >
        <ClienteForm
          key={modalOpen ? (editingCliente?.id ?? "new") : ""}
          defaultValues={editingCliente}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isLoading={isFormLoading}
        />
      </Modal>
    </div>
  );
}
