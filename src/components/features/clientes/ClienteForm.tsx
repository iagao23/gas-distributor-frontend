"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import type { ClienteDto, CriarClienteDto } from "@/types/cliente";

const schema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(120),
  telefone: z
    .string()
    .min(10, "Telefone inválido")
    .regex(/^\d{10,11}$/, "Telefone deve ter 10 ou 11 dígitos (só números)"),
  endereco: z.string().min(3, "Endereço obrigatório").max(200),
  complemento: z.string().max(100).optional(),
  bairro: z.string().min(2, "Bairro obrigatório").max(100),
  cidade: z.string().min(2, "Cidade obrigatória").max(100),
  observacoes: z.string().max(500).optional(),
});

export type ClienteFormValues = z.infer<typeof schema>;

interface ClienteFormProps {
  defaultValues?: ClienteDto;
  onSubmit: (data: CriarClienteDto) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ClienteForm({ defaultValues, onSubmit, onCancel, isLoading }: ClienteFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClienteFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: "",
      telefone: "",
      endereco: "",
      complemento: "",
      bairro: "",
      cidade: "",
      observacoes: "",
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        nome: defaultValues.nome,
        telefone: defaultValues.telefone,
        endereco: defaultValues.endereco,
        complemento: defaultValues.complemento ?? "",
        bairro: defaultValues.bairro,
        cidade: defaultValues.cidade,
        observacoes: defaultValues.observacoes ?? "",
      });
    }
  }, [defaultValues, reset]);

  async function handleFormSubmit(data: ClienteFormValues) {
    await onSubmit({
      nome: data.nome,
      telefone: data.telefone,
      endereco: data.endereco,
      complemento: data.complemento || undefined,
      bairro: data.bairro,
      cidade: data.cidade,
      observacoes: data.observacoes || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="nome" required>Nome</Label>
          <Input id="nome" placeholder="Maria Silva" error={errors.nome?.message} {...register("nome")} />
        </div>
        <div>
          <Label htmlFor="telefone" required>Telefone (só números)</Label>
          <Input id="telefone" placeholder="11999990000" error={errors.telefone?.message} {...register("telefone")} />
        </div>
      </div>
      <div>
        <Label htmlFor="endereco" required>Endereço</Label>
        <Input id="endereco" placeholder="Rua das Flores, 100" error={errors.endereco?.message} {...register("endereco")} />
      </div>
      <div>
        <Label htmlFor="complemento">Complemento</Label>
        <Input id="complemento" placeholder="Apto 12" error={errors.complemento?.message} {...register("complemento")} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bairro" required>Bairro</Label>
          <Input id="bairro" placeholder="Centro" error={errors.bairro?.message} {...register("bairro")} />
        </div>
        <div>
          <Label htmlFor="cidade" required>Cidade</Label>
          <Input id="cidade" placeholder="Belém" error={errors.cidade?.message} {...register("cidade")} />
        </div>
      </div>
      <div>
        <Label htmlFor="observacoes">Observações</Label>
        <Textarea id="observacoes" placeholder="Prefere entrega pela manhã..." error={errors.observacoes?.message} {...register("observacoes")} />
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
