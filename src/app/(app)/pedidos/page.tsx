"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { usePedidos, useCriarPedido } from "@/lib/hooks/usePedidos";
import { PedidoForm } from "@/components/features/pedidos/PedidoForm";
import { StatusActions } from "@/components/features/pedidos/StatusActions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatBRL, formatDataHoraBR } from "@/lib/utils/format";
import {
  statusPedidoLabel,
  statusPedidoTone,
  tipoBotijaoLabel,
  formaPagamentoLabel,
  canalLabel,
} from "@/lib/utils/enums";
import { STATUS_PEDIDO } from "@/constants/enums";
import type { ListPedidosQuery, StatusPedido, CriarPedidoDto } from "@/types/pedido";

export default function PedidosPage() {
  const [page, setPage] = useState(1);
  const [filtroStatus, setFiltroStatus] = useState<StatusPedido | "">("");
  const [modalOpen, setModalOpen] = useState(false);

  const query: ListPedidosQuery = {
    ...(filtroStatus ? { status: filtroStatus } : {}),
    page,
    pageSize: 20,
  };

  const { data, isLoading } = usePedidos(query);
  const criar = useCriarPedido();

  function handlePageChange(p: number) {
    setPage(p);
  }

  async function handleCriar(dto: CriarPedidoDto) {
    await criar.mutateAsync(dto);
    setModalOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pedidos</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {data?.totalCount ?? 0} pedido{data?.totalCount !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Novo pedido
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex gap-3 flex-wrap">
        <div className="w-48">
          <Select
            value={filtroStatus}
            onChange={(e) => {
              setFiltroStatus(e.target.value as StatusPedido | "");
              setPage(1);
            }}
          >
            <option value="">Todos os status</option>
            {STATUS_PEDIDO.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>
      </div>

      {/* Tabela */}
      <Table>
        <THead>
          <tr>
            <TH>Cliente</TH>
            <TH>Produto</TH>
            <TH>Valor</TH>
            <TH>Pagamento</TH>
            <TH>Canal</TH>
            <TH>Status</TH>
            <TH>Entregador</TH>
            <TH>Criado em</TH>
            <TH>Ações</TH>
          </tr>
        </THead>
        <TBody>
          {isLoading ? (
            <TableSkeleton rows={6} />
          ) : !data || data.items.length === 0 ? (
            <tr>
              <td colSpan={9}>
                <EmptyState
                  title="Nenhum pedido encontrado"
                  action={<Button size="sm" onClick={() => setModalOpen(true)}>Novo pedido</Button>}
                />
              </td>
            </tr>
          ) : (
            data.items.map((p) => (
              <TR key={p.id}>
                <TD>
                  <div>
                    <p className="font-medium text-slate-800">{p.clienteNome}</p>
                    <p className="text-xs text-slate-400">{p.clienteTelefone}</p>
                  </div>
                </TD>
                <TD>
                  {p.quantidadeBotijoes}x {tipoBotijaoLabel(p.tipoBotijao)}
                </TD>
                <TD className="font-medium">{formatBRL(p.valorTotal)}</TD>
                <TD>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs">{formaPagamentoLabel(p.formaPagamento)}</span>
                    <Badge tone={p.pago ? "green" : "gray"}>
                      {p.pago ? "Pago" : "Pendente"}
                    </Badge>
                  </div>
                </TD>
                <TD className="text-xs text-slate-500">{canalLabel(p.canal)}</TD>
                <TD>
                  <Badge tone={statusPedidoTone(p.status)}>
                    {statusPedidoLabel(p.status)}
                  </Badge>
                </TD>
                <TD className="text-slate-500">{p.entregadorNome ?? "—"}</TD>
                <TD className="text-xs text-slate-400">{formatDataHoraBR(p.criadoEm)}</TD>
                <TD>
                  <StatusActions pedido={p} />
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
        title="Novo pedido"
        size="lg"
      >
        <PedidoForm
          key={modalOpen ? "open" : ""}
          onSubmit={handleCriar}
          onCancel={() => setModalOpen(false)}
          isLoading={criar.isPending}
        />
      </Modal>
    </div>
  );
}
