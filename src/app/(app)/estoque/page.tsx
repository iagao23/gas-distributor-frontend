"use client";

import { useState } from "react";
import { Plus, TrendingUp, TrendingDown, Package } from "lucide-react";
import { useEstoque, useMovimentacoes, useRegistrarMovimentacao } from "@/lib/hooks/useEstoque";
import { MovimentacaoForm } from "@/components/features/estoque/MovimentacaoForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { formatDataHoraBR } from "@/lib/utils/format";
import { tipoBotijaoLabel, tipoMovimentacaoLabel, tipoMovimentacaoTone } from "@/lib/utils/enums";
import { TIPO_MOVIMENTACAO } from "@/constants/enums";
import type { ListMovimentacoesQuery, TipoMovimentacao, RegistrarMovimentacaoDto } from "@/types/estoque";

export default function EstoquePage() {
  const [page, setPage] = useState(1);
  const [filtroTipo, setFiltroTipo] = useState<TipoMovimentacao | "">("");
  const [modalOpen, setModalOpen] = useState(false);

  const query: ListMovimentacoesQuery = {
    ...(filtroTipo ? { tipo: filtroTipo } : {}),
    page,
    pageSize: 20,
  };

  const { data: estoque, isLoading: estoqueLoading } = useEstoque();
  const { data: movimentacoes, isLoading: movLoading } = useMovimentacoes(query);
  const registrar = useRegistrarMovimentacao();

  async function handleRegistrar(dto: RegistrarMovimentacaoDto) {
    await registrar.mutateAsync(dto);
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Estoque</h1>
          <p className="text-sm text-slate-500 mt-0.5">Controle de botijões por tipo</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Registrar movimentação
        </Button>
      </div>

      {/* Cards de estoque atual */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {estoqueLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-5 w-24 mb-3" />
                <Skeleton className="h-10 w-20 mb-2" />
                <Skeleton className="h-4 w-32" />
              </Card>
            ))
          : (estoque ?? []).map((e) => (
              <Card key={e.id}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    <span className="font-semibold text-slate-700">
                      {tipoBotijaoLabel(e.tipoBotijao)}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Atualizado {formatDataHoraBR(e.ultimaAtualizacao)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-green-50 rounded-lg p-3">
                    <TrendingUp className="h-4 w-4 text-green-600 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-green-700">{e.quantidadeCheia}</p>
                    <p className="text-xs text-green-600">Cheios</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <TrendingDown className="h-4 w-4 text-slate-400 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-slate-600">{e.quantidadeVazia}</p>
                    <p className="text-xs text-slate-500">Vazios</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <Package className="h-4 w-4 text-blue-400 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-blue-600">{e.quantidadeReserva}</p>
                    <p className="text-xs text-blue-500">Reserva</p>
                  </div>
                </div>
              </Card>
            ))}
      </div>

      {/* Histórico de movimentações */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-700">Histórico de movimentações</h2>
          <div className="w-52">
            <Select
              value={filtroTipo}
              onChange={(e) => {
                setFiltroTipo(e.target.value as TipoMovimentacao | "");
                setPage(1);
              }}
            >
              <option value="">Todos os tipos</option>
              {TIPO_MOVIMENTACAO.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <Table>
          <THead>
            <tr>
              <TH>Tipo</TH>
              <TH>Botijão</TH>
              <TH>Quantidade</TH>
              <TH>Observação</TH>
              <TH>Usuário</TH>
              <TH>Data</TH>
            </tr>
          </THead>
          <TBody>
            {movLoading ? (
              <TableSkeleton rows={5} />
            ) : !movimentacoes || movimentacoes.items.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState title="Nenhuma movimentação registrada" />
                </td>
              </tr>
            ) : (
              movimentacoes.items.map((m) => (
                <TR key={m.id}>
                  <TD>
                    <Badge tone={tipoMovimentacaoTone(m.tipo)}>
                      {tipoMovimentacaoLabel(m.tipo)}
                    </Badge>
                  </TD>
                  <TD>{tipoBotijaoLabel(m.tipoBotijao)}</TD>
                  <TD className="font-medium">{m.quantidade}</TD>
                  <TD className="text-slate-500 text-xs max-w-xs truncate">
                    {m.observacao ?? "—"}
                  </TD>
                  <TD className="text-slate-500">{m.usuarioNome}</TD>
                  <TD className="text-xs text-slate-400">{formatDataHoraBR(m.criadoEm)}</TD>
                </TR>
              ))
            )}
          </TBody>
        </Table>

        {movimentacoes && movimentacoes.totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={movimentacoes.totalPages}
            totalCount={movimentacoes.totalCount}
            pageSize={20}
            onPageChange={setPage}
          />
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar movimentação"
        size="sm"
      >
        <MovimentacaoForm
          key={modalOpen ? "open" : ""}
          onSubmit={handleRegistrar}
          onCancel={() => setModalOpen(false)}
          isLoading={registrar.isPending}
        />
      </Modal>
    </div>
  );
}
