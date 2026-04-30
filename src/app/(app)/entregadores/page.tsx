"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  useEntregadores,
  useCriarEntregador,
  useAtualizarEntregador,
  useDesativarEntregador,
} from "@/lib/hooks/useEntregadores";
import { EntregadorForm } from "@/components/features/entregadores/EntregadorForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatTelefone } from "@/lib/utils/format";
import type { EntregadorDto, CriarEntregadorDto, AtualizarEntregadorDto } from "@/types/entregador";

export default function EntregadoresPage() {
  const [somenteAtivos, setSomenteAtivos] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState<EntregadorDto | undefined>();

  const { data: entregadores = [], isLoading } = useEntregadores(somenteAtivos);
  const criar = useCriarEntregador();
  const atualizar = useAtualizarEntregador();
  const desativar = useDesativarEntregador();

  function openCreate() {
    setEditando(undefined);
    setModalOpen(true);
  }

  function openEdit(e: EntregadorDto) {
    setEditando(e);
    setModalOpen(true);
  }

  async function handleSubmit(dto: CriarEntregadorDto | AtualizarEntregadorDto) {
    if (editando) {
      await atualizar.mutateAsync({ id: editando.id, dto: dto as AtualizarEntregadorDto });
    } else {
      await criar.mutateAsync(dto as CriarEntregadorDto);
    }
    setModalOpen(false);
  }

  async function handleDesativar(id: string) {
    if (!window.confirm("Desativar este entregador?")) return;
    await desativar.mutateAsync(id);
  }

  const isFormLoading = criar.isPending || atualizar.isPending;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Entregadores</h1>
          <p className="text-sm text-slate-500 mt-0.5">{entregadores.length} entregador{entregadores.length !== 1 ? "es" : ""}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Novo entregador
        </Button>
      </div>

      {/* Filtro */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={somenteAtivos}
            onChange={(e) => setSomenteAtivos(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Somente ativos
        </label>
      </div>

      <Table>
        <THead>
          <tr>
            <TH>Nome</TH>
            <TH>Telefone</TH>
            <TH>CNH</TH>
            <TH>Status</TH>
            <TH className="text-right">Ações</TH>
          </tr>
        </THead>
        <TBody>
          {isLoading ? (
            <TableSkeleton rows={4} />
          ) : entregadores.length === 0 ? (
            <tr>
              <td colSpan={5}>
                <EmptyState
                  title="Nenhum entregador encontrado"
                  action={<Button size="sm" onClick={openCreate}>Novo entregador</Button>}
                />
              </td>
            </tr>
          ) : (
            entregadores.map((e) => (
              <TR key={e.id}>
                <TD className="font-medium text-slate-800">{e.nome}</TD>
                <TD>{formatTelefone(e.telefone)}</TD>
                <TD className="text-slate-500">{e.cnh ?? "—"}</TD>
                <TD>
                  <Badge tone={e.ativo ? "green" : "gray"}>
                    {e.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(e)}
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {e.ativo && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDesativar(e.id)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editando ? "Editar entregador" : "Novo entregador"}
        size="sm"
      >
        <EntregadorForm
          key={modalOpen ? (editando?.id ?? "new") : ""}
          defaultValues={editando}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isLoading={isFormLoading}
        />
      </Modal>
    </div>
  );
}
