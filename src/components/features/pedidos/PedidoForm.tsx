"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search } from "lucide-react";
import { clientesApi } from "@/lib/api/clientes.api";
import { ApiError } from "@/types/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { TIPO_BOTIJAO, CANAL_PEDIDO, FORMA_PAGAMENTO } from "@/constants/enums";
import { localDatetimeToUtc } from "@/lib/utils/format";
import type { CriarPedidoDto } from "@/types/pedido";
import type { ClienteDto } from "@/types/cliente";

const schema = z.object({
  telefoneBusca: z.string().optional(),
  canal: z.enum(["WhatsApp", "Web", "Telefone"]),
  tipoBotijao: z.enum(["P13", "P20", "P45"]),
  quantidadeBotijoes: z.coerce.number().int().min(1, "Mínimo 1 botijão"),
  valorTotal: z.coerce.number().min(0.01, "Valor deve ser maior que zero"),
  formaPagamento: z.enum(["Dinheiro", "Pix", "Cartao"]),
  dataEntregaPrevista: z.string().optional(),
  observacoes: z.string().max(500).optional(),
});

type PedidoFormValues = z.infer<typeof schema>;

interface PedidoFormProps {
  onSubmit: (dto: CriarPedidoDto) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PedidoForm({ onSubmit, onCancel, isLoading }: PedidoFormProps) {
  const [cliente, setCliente] = useState<ClienteDto | null>(null);
  const [buscandoCliente, setBuscandoCliente] = useState(false);
  const [clienteErro, setClienteErro] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<PedidoFormValues>({
    resolver: zodResolver(schema) as Resolver<PedidoFormValues>,
    defaultValues: {
      telefoneBusca: "",
      canal: "Telefone",
      tipoBotijao: "P13",
      quantidadeBotijoes: 1,
      valorTotal: 0,
      formaPagamento: "Dinheiro",
      dataEntregaPrevista: "",
      observacoes: "",
    },
  });

  async function buscarCliente() {
    const tel = getValues("telefoneBusca")?.replace(/\D/g, "");
    if (!tel || tel.length < 10) {
      setClienteErro("Digite um telefone válido (10 ou 11 dígitos)");
      return;
    }
    setBuscandoCliente(true);
    setClienteErro(null);
    try {
      const c = await clientesApi.getByTelefone(tel);
      setCliente(c);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Cliente não encontrado";
      setClienteErro(msg);
      setCliente(null);
    } finally {
      setBuscandoCliente(false);
    }
  }

  async function handleFormSubmit(data: PedidoFormValues) {
    if (!cliente) { setClienteErro("Busque e selecione um cliente primeiro"); return; }
    await onSubmit({
      clienteId: cliente.id,
      canal: data.canal,
      tipoBotijao: data.tipoBotijao,
      quantidadeBotijoes: data.quantidadeBotijoes,
      valorTotal: data.valorTotal,
      formaPagamento: data.formaPagamento,
      dataEntregaPrevista: data.dataEntregaPrevista
        ? localDatetimeToUtc(data.dataEntregaPrevista)
        : undefined,
      observacoes: data.observacoes || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
      {/* Busca de cliente */}
      <div>
        <Label required>Cliente (buscar por telefone)</Label>
        <div className="flex gap-2">
          <Input
            placeholder="11999990000 (só números)"
            {...register("telefoneBusca")}
            className="flex-1"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={buscarCliente}
            loading={buscandoCliente}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
        {clienteErro && <p className="text-xs text-red-600 mt-1">{clienteErro}</p>}
        {cliente && (
          <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md text-sm">
            <p className="font-medium text-green-800">{cliente.nome}</p>
            <p className="text-green-600 text-xs">
              {cliente.endereco}, {cliente.bairro} — {cliente.cidade}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>Tipo de botijão</Label>
          <Select error={errors.tipoBotijao?.message} {...register("tipoBotijao")}>
            {TIPO_BOTIJAO.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label required>Quantidade</Label>
          <Input
            type="number"
            min={1}
            error={errors.quantidadeBotijoes?.message}
            {...register("quantidadeBotijoes")}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>Valor total (R$)</Label>
          <Input
            type="number"
            step="0.01"
            min={0.01}
            placeholder="0.00"
            error={errors.valorTotal?.message}
            {...register("valorTotal")}
          />
        </div>
        <div>
          <Label required>Forma de pagamento</Label>
          <Select error={errors.formaPagamento?.message} {...register("formaPagamento")}>
            {FORMA_PAGAMENTO.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>Canal do pedido</Label>
          <Select error={errors.canal?.message} {...register("canal")}>
            {CANAL_PEDIDO.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Entrega prevista</Label>
          <Input
            type="datetime-local"
            error={errors.dataEntregaPrevista?.message}
            {...register("dataEntregaPrevista")}
          />
        </div>
      </div>

      <div>
        <Label>Observações</Label>
        <Textarea
          placeholder="Entregar no fundo da casa..."
          error={errors.observacoes?.message}
          {...register("observacoes")}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" loading={isLoading}>Criar pedido</Button>
      </div>
    </form>
  );
}
