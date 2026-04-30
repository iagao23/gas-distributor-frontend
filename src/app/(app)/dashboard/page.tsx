"use client";

import Link from "next/link";
import {
  ShoppingCart,
  Package,
  CheckCircle,
  Truck,
  AlertCircle,
} from "lucide-react";
import { useEstoque } from "@/lib/hooks/useEstoque";
import { usePedidosHoje } from "@/lib/hooks/usePedidos";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TBody, TR, TD } from "@/components/ui/Table";
import { formatBRL, formatDataHoraBR } from "@/lib/utils/format";
import { statusPedidoLabel, statusPedidoTone, tipoBotijaoLabel } from "@/lib/utils/enums";
import type { StatusPedido } from "@/types/pedido";
import { ROUTES } from "@/constants/routes";

const STATUS_ORDER: StatusPedido[] = ["Recebido", "Confirmado", "EmRota", "Entregue", "Cancelado"];

export default function DashboardPage() {
  const { data: estoque, isLoading: estoqueLoading } = useEstoque();
  const { data: pedidosHoje, isLoading: pedidosLoading } = usePedidosHoje();

  const contadores = STATUS_ORDER.reduce(
    (acc, s) => {
      acc[s] = pedidosHoje?.filter((p) => p.status === s).length ?? 0;
      return acc;
    },
    {} as Record<StatusPedido, number>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Visão geral do dia</p>
      </div>

      {/* Pedidos do dia — contadores */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STATUS_ORDER.map((s) => (
          <Card key={s} className="p-4">
            <p className="text-xs text-slate-500 mb-1">{statusPedidoLabel(s)}</p>
            {pedidosLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <p className="text-2xl font-bold text-slate-800">{contadores[s]}</p>
            )}
          </Card>
        ))}
      </div>

      {/* Estoque */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Package className="h-4 w-4" /> Estoque Atual
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {estoqueLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-5 w-24 mb-3" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </Card>
              ))
            : (estoque ?? []).map((e) => (
                <Card key={e.id}>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
                    {tipoBotijaoLabel(e.tipoBotijao)}
                  </p>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-bold text-slate-800">
                      {e.quantidadeCheia}
                    </span>
                    <span className="text-sm text-slate-400 mb-1">cheios</span>
                  </div>
                  <div className="flex gap-3 mt-2 text-sm text-slate-500">
                    <span>{e.quantidadeVazia} vazios</span>
                    <span>{e.quantidadeReserva} reserva</span>
                  </div>
                  {e.quantidadeCheia < 5 && (
                    <div className="flex items-center gap-1 mt-3 text-xs text-orange-600 font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Estoque baixo
                    </div>
                  )}
                </Card>
              ))}
        </div>
      </div>

      {/* Pedidos do dia */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-700 flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" /> Pedidos de Hoje
          </h2>
          <Link href={ROUTES.pedidos}>
            <Button variant="ghost" size="sm">Ver todos</Button>
          </Link>
        </div>

        {pedidosLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !pedidosHoje || pedidosHoje.length === 0 ? (
          <Card>
            <EmptyState
              title="Nenhum pedido hoje"
              description="Crie o primeiro pedido do dia"
              action={
                <Link href={ROUTES.pedidos}>
                  <Button size="sm">Ir para Pedidos</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Cliente</TH>
                <TH>Produto</TH>
                <TH>Valor</TH>
                <TH>Status</TH>
                <TH>Horário</TH>
              </tr>
            </THead>
            <TBody>
              {pedidosHoje.slice(0, 10).map((p) => (
                <TR key={p.id}>
                  <TD>
                    <div>
                      <p className="font-medium text-slate-800">{p.clienteNome}</p>
                      <p className="text-xs text-slate-400">{p.clienteTelefone}</p>
                    </div>
                  </TD>
                  <TD>
                    {p.quantidadeBotijoes}x {p.tipoBotijao}
                  </TD>
                  <TD className="font-medium">{formatBRL(p.valorTotal)}</TD>
                  <TD>
                    <Badge tone={statusPedidoTone(p.status)}>
                      {statusPedidoLabel(p.status)}
                    </Badge>
                  </TD>
                  <TD className="text-slate-500 text-xs">
                    {formatDataHoraBR(p.criadoEm)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[
          { href: ROUTES.pedidos, label: "Novo Pedido", icon: ShoppingCart, tone: "blue" },
          { href: ROUTES.estoque, label: "Ver Estoque", icon: Package, tone: "green" },
          { href: ROUTES.clientes, label: "Clientes", icon: CheckCircle, tone: "yellow" },
          { href: ROUTES.entregadores, label: "Entregadores", icon: Truck, tone: "gray" },
        ].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow p-4">
              <Icon className="h-5 w-5 text-blue-600 shrink-0" />
              <span className="text-sm font-medium text-slate-700">{label}</span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
