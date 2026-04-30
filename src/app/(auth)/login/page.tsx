"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Flame } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { authApi } from "@/lib/api/auth.api";
import { ApiError } from "@/types/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

const loginSchema = z.object({
  tenantSlug: z
    .string()
    .min(2, "Slug deve ter ao menos 2 caracteres")
    .regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});
type LoginForm = z.infer<typeof loginSchema>;

const registroSchema = z.object({
  nomeDistribuidora: z.string().min(2, "Nome muito curto"),
  slug: z
    .string()
    .min(2, "Slug deve ter ao menos 2 caracteres")
    .regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  nomeAdmin: z.string().min(2, "Nome muito curto"),
  emailAdmin: z.string().email("E-mail inválido"),
  senhaAdmin: z.string().min(8, "Senha deve ter ao menos 8 caracteres"),
});
type RegistroForm = z.infer<typeof registroSchema>;

export default function LoginPage() {
  const { login, initSession } = useAuth();
  const router = useRouter();
  const [showRegistro, setShowRegistro] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { tenantSlug: "", email: "", senha: "" },
  });

  const {
    register: regReg,
    handleSubmit: handleRegSubmit,
    formState: { errors: regErrors, isSubmitting: regSubmitting },
    reset: resetReg,
  } = useForm<RegistroForm>({
    resolver: zodResolver(registroSchema),
    defaultValues: {
      nomeDistribuidora: "",
      slug: "",
      nomeAdmin: "",
      emailAdmin: "",
      senhaAdmin: "",
    },
  });

  async function onLogin(data: LoginForm) {
    try {
      await login(data);
      router.push("/dashboard");
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Credenciais inválidas";
      toast.error(msg);
    }
  }

  async function onRegistro(data: RegistroForm) {
    try {
      const response = await authApi.registrarDistribuidora(data);
      initSession(response);
      toast.success("Distribuidora cadastrada com sucesso!");
      setShowRegistro(false);
      resetReg();
      router.push("/dashboard");
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Erro ao registrar distribuidora";
      toast.error(msg);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2 text-white">
            <Flame className="h-8 w-8 text-orange-400" />
            <span className="text-2xl font-bold tracking-tight">GasDistributor</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-xl font-bold text-slate-800 mb-1">Entrar</h1>
          <p className="text-sm text-slate-500 mb-6">Acesse o painel da sua distribuidora</p>

          <form onSubmit={handleSubmit(onLogin)} noValidate className="space-y-4">
            <div>
              <Label htmlFor="tenantSlug" required>Slug da distribuidora</Label>
              <Input
                id="tenantSlug"
                placeholder="ex: belem-gas"
                autoComplete="organization"
                error={errors.tenantSlug?.message}
                {...register("tenantSlug")}
              />
            </div>
            <div>
              <Label htmlFor="email" required>E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>
            <div>
              <Label htmlFor="senha" required>Senha</Label>
              <Input
                id="senha"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                error={errors.senha?.message}
                {...register("senha")}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              loading={isSubmitting}
            >
              Entrar
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setShowRegistro(true)}
              className="text-sm text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            >
              Cadastrar nova distribuidora
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={showRegistro}
        onClose={() => setShowRegistro(false)}
        title="Cadastrar distribuidora"
        size="md"
      >
        <form onSubmit={handleRegSubmit(onRegistro)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="nomeDistribuidora" required>Nome da distribuidora</Label>
            <Input
              id="nomeDistribuidora"
              placeholder="Distribuidora Belem Gás"
              error={regErrors.nomeDistribuidora?.message}
              {...regReg("nomeDistribuidora")}
            />
          </div>
          <div>
            <Label htmlFor="slug" required>Slug (identificador único)</Label>
            <Input
              id="slug"
              placeholder="belem-gas"
              error={regErrors.slug?.message}
              {...regReg("slug")}
            />
            <p className="text-xs text-slate-400 mt-1">Só letras minúsculas, números e hífens. Não pode ser alterado depois.</p>
          </div>
          <div>
            <Label htmlFor="nomeAdmin" required>Seu nome (administrador)</Label>
            <Input
              id="nomeAdmin"
              placeholder="João Silva"
              error={regErrors.nomeAdmin?.message}
              {...regReg("nomeAdmin")}
            />
          </div>
          <div>
            <Label htmlFor="emailAdmin" required>E-mail do administrador</Label>
            <Input
              id="emailAdmin"
              type="email"
              placeholder="joao@belemgas.com"
              error={regErrors.emailAdmin?.message}
              {...regReg("emailAdmin")}
            />
          </div>
          <div>
            <Label htmlFor="senhaAdmin" required>Senha (mín. 8 caracteres)</Label>
            <Input
              id="senhaAdmin"
              type="password"
              placeholder="••••••••"
              error={regErrors.senhaAdmin?.message}
              {...regReg("senhaAdmin")}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowRegistro(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={regSubmitting}>
              Cadastrar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
