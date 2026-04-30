"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { TIPO_BOTIJAO, TIPO_MOVIMENTACAO } from "@/constants/enums";
import type { RegistrarMovimentacaoDto } from "@/types/estoque";

const schema = z.object({
  tipoBotijao: z.enum(["P13", "P20", "P45"]),
  tipo: z.enum(["EntradaCheia", "SaidaCheia", "RetornoVazia", "SaidaVazia"]),
  quantidade: z.coerce.number().int().min(1, "Mínimo 1 unidade"),
  observacao: z.string().max(300).optional(),
});

type MovimentacaoFormValues = z.infer<typeof schema>;

interface MovimentacaoFormProps {
  onSubmit: (dto: RegistrarMovimentacaoDto) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function MovimentacaoForm({ onSubmit, onCancel, isLoading }: MovimentacaoFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MovimentacaoFormValues>({
    resolver: zodResolver(schema) as Resolver<MovimentacaoFormValues>,
    defaultValues: { tipoBotijao: "P13", tipo: "EntradaCheia", quantidade: 1 },
  });

  async function handleFormSubmit(data: MovimentacaoFormValues) {
    await onSubmit({
      tipoBotijao: data.tipoBotijao,
      tipo: data.tipo,
      quantidade: data.quantidade,
      observacao: data.observacao || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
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
          <Label required>Tipo de movimentação</Label>
          <Select error={errors.tipo?.message} {...register("tipo")}>
            {TIPO_MOVIMENTACAO.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <Label required>Quantidade</Label>
        <Input
          type="number"
          min={1}
          error={errors.quantidade?.message}
          {...register("quantidade")}
        />
      </div>
      <div>
        <Label>Observação</Label>
        <Textarea
          placeholder="Retorno da rota da manhã..."
          error={errors.observacao?.message}
          {...register("observacao")}
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" loading={isLoading}>Registrar</Button>
      </div>
    </form>
  );
}
