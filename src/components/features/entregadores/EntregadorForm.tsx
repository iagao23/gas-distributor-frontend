"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { EntregadorDto, CriarEntregadorDto, AtualizarEntregadorDto } from "@/types/entregador";

const schema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(120),
  telefone: z
    .string()
    .min(10, "Telefone inválido")
    .regex(/^\d{10,11}$/, "Telefone deve ter 10 ou 11 dígitos (só números)"),
  cnh: z.string().max(20).optional(),
});

type EntregadorFormValues = z.infer<typeof schema>;

interface EntregadorFormProps {
  defaultValues?: EntregadorDto;
  onSubmit: (data: CriarEntregadorDto | AtualizarEntregadorDto) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function EntregadorForm({ defaultValues, onSubmit, onCancel, isLoading }: EntregadorFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EntregadorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nome: "", telefone: "", cnh: "" },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        nome: defaultValues.nome,
        telefone: defaultValues.telefone,
        cnh: defaultValues.cnh ?? "",
      });
    }
  }, [defaultValues, reset]);

  async function handleFormSubmit(data: EntregadorFormValues) {
    if (defaultValues) {
      await onSubmit({
        nome: data.nome,
        telefone: data.telefone,
        cnh: data.cnh || undefined,
        ativo: defaultValues.ativo,
      } as AtualizarEntregadorDto);
    } else {
      await onSubmit({
        nome: data.nome,
        telefone: data.telefone,
        cnh: data.cnh || undefined,
      } as CriarEntregadorDto);
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
      <div>
        <Label htmlFor="nome" required>Nome</Label>
        <Input id="nome" placeholder="Carlos Santos" error={errors.nome?.message} {...register("nome")} />
      </div>
      <div>
        <Label htmlFor="telefone" required>Telefone (só números)</Label>
        <Input id="telefone" placeholder="11988880000" error={errors.telefone?.message} {...register("telefone")} />
      </div>
      <div>
        <Label htmlFor="cnh">CNH</Label>
        <Input id="cnh" placeholder="12345678901" error={errors.cnh?.message} {...register("cnh")} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" loading={isLoading}>
          {defaultValues ? "Salvar" : "Cadastrar"}
        </Button>
      </div>
    </form>
  );
}
