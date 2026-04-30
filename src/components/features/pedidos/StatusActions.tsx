"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAtualizarStatusPedido, useAtribuirEntregador } from "@/lib/hooks/usePedidos";
import { useEntregadores } from "@/lib/hooks/useEntregadores";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import type { PedidoDto, StatusPedido } from "@/types/pedido";

const PROXIMOS_STATUS: Partial<Record<StatusPedido, StatusPedido>> = {
  Recebido: "Confirmado",
  Confirmado: "EmRota",
  EmRota: "Entregue",
};

const LABELS_BOTAO: Partial<Record<StatusPedido, string>> = {
  Recebido: "Confirmar",
  Confirmado: "Enviar p/ rota",
  EmRota: "Marcar entregue",
};

interface StatusActionsProps {
  pedido: PedidoDto;
}

export function StatusActions({ pedido }: StatusActionsProps) {
  const [atribuirOpen, setAtribuirOpen] = useState(false);
  const [pagoOpen, setPagoOpen] = useState(false);

  const atualizarStatus = useAtualizarStatusPedido();
  const atribuirEntregador = useAtribuirEntregador();
  const { data: entregadores = [] } = useEntregadores(true);

  const { register, handleSubmit } = useForm<{ entregadorId: string; pago: string }>();

  const proximo = PROXIMOS_STATUS[pedido.status];
  const labelBotao = LABELS_BOTAO[pedido.status];

  if (pedido.status === "Entregue" || pedido.status === "Cancelado") return null;

  async function handleAvancarStatus() {
    if (!proximo) return;
    if (proximo === "EmRota") {
      setAtribuirOpen(true);
      return;
    }
    if (proximo === "Entregue") {
      setPagoOpen(true);
      return;
    }
    await atualizarStatus.mutateAsync({ id: pedido.id, dto: { status: proximo } });
  }

  async function handleAtribuirEEnviar(data: { entregadorId: string }) {
    if (data.entregadorId) {
      await atribuirEntregador.mutateAsync({ id: pedido.id, dto: { entregadorId: data.entregadorId } });
    }
    await atualizarStatus.mutateAsync({ id: pedido.id, dto: { status: "EmRota" } });
    setAtribuirOpen(false);
  }

  async function handleEntregue(data: { pago: string }) {
    await atualizarStatus.mutateAsync({
      id: pedido.id,
      dto: { status: "Entregue", pago: data.pago === "sim" },
    });
    setPagoOpen(false);
  }

  async function handleCancelar() {
    if (!window.confirm("Cancelar este pedido?")) return;
    await atualizarStatus.mutateAsync({ id: pedido.id, dto: { status: "Cancelado" } });
  }

  return (
    <>
      <div className="flex items-center gap-1">
        {labelBotao && (
          <Button
            size="sm"
            onClick={handleAvancarStatus}
            loading={atualizarStatus.isPending}
          >
            {labelBotao}
          </Button>
        )}
        <Button
          variant="danger"
          size="sm"
          onClick={handleCancelar}
          loading={atualizarStatus.isPending}
        >
          Cancelar
        </Button>
      </div>

      {/* Modal: atribuir entregador antes de colocar EmRota */}
      <Modal open={atribuirOpen} onClose={() => setAtribuirOpen(false)} title="Enviar para rota" size="sm">
        <form onSubmit={handleSubmit(handleAtribuirEEnviar)} className="space-y-4">
          <div>
            <Label>Entregador (opcional)</Label>
            <Select {...register("entregadorId")}>
              <option value="">Sem entregador definido</option>
              {entregadores.map((e) => (
                <option key={e.id} value={e.id}>{e.nome}</option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setAtribuirOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={atualizarStatus.isPending || atribuirEntregador.isPending}>
              Enviar p/ rota
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: confirmar pagamento ao entregar */}
      <Modal open={pagoOpen} onClose={() => setPagoOpen(false)} title="Confirmar entrega" size="sm">
        <form onSubmit={handleSubmit(handleEntregue)} className="space-y-4">
          <div>
            <Label required>Pagamento recebido?</Label>
            <Select {...register("pago")}>
              <option value="sim">Sim, pagamento recebido</option>
              <option value="nao">Não (pagar depois)</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setPagoOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={atualizarStatus.isPending}>Confirmar entrega</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
