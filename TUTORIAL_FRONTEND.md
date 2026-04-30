# Tutorial Frontend — GasDistributor

> Tutorial completo de uso, manutenção e arquitetura do frontend. Leia do início ao fim na primeira vez.

---

## Sumário

1. [O que é este frontend](#1-o-que-é-este-frontend)
2. [Como rodar localmente](#2-como-rodar-localmente)
3. [Estrutura de pastas explicada](#3-estrutura-de-pastas-explicada)
4. [Como funciona a autenticação](#4-como-funciona-a-autenticação)
5. [Como funciona a comunicação com o backend](#5-como-funciona-a-comunicação-com-o-backend)
6. [Telas e funcionalidades](#6-telas-e-funcionalidades)
   - [6.1 Login](#61-login)
   - [6.2 Dashboard](#62-dashboard)
   - [6.3 Clientes](#63-clientes)
   - [6.4 Pedidos](#64-pedidos)
   - [6.5 Estoque](#65-estoque)
   - [6.6 Entregadores](#66-entregadores)
7. [Guia de manutenção](#7-guia-de-manutenção)
   - [7.1 Adicionar uma nova tela/rota](#71-adicionar-uma-nova-telarota)
   - [7.2 Adicionar um novo campo ao formulário](#72-adicionar-um-novo-campo-ao-formulário)
   - [7.3 Adicionar um novo endpoint da API](#73-adicionar-um-novo-endpoint-da-api)
   - [7.4 Adicionar ou alterar um enum](#74-adicionar-ou-alterar-um-enum)
   - [7.5 Mudar a URL do backend](#75-mudar-a-url-do-backend)
   - [7.6 Adicionar nova dependência](#76-adicionar-nova-dependência)
8. [Arquitetura e decisões técnicas](#8-arquitetura-e-decisões-técnicas)
9. [Fluxo de dados ponta a ponta](#9-fluxo-de-dados-ponta-a-ponta)
10. [Variáveis de ambiente](#10-variáveis-de-ambiente)
11. [Deploy](#11-deploy)
12. [Problemas comuns e soluções](#12-problemas-comuns-e-soluções)

---

## 1. O que é este frontend

Painel web do GasDistributor. É uma SPA (Single Page Application) construída com **Next.js 14 App Router** que consome a API REST do backend ASP.NET Core.

**O que você pode fazer:**
- Fazer login na distribuidora pelo slug + e-mail + senha
- Ver um dashboard com estoque e pedidos do dia
- Cadastrar, editar e desativar clientes
- Criar pedidos, avançar o status deles (Recebido → Confirmado → Em Rota → Entregue) e cancelar
- Ver e controlar o estoque de botijões P13, P20, P45
- Cadastrar e gerenciar entregadores

**O que este frontend NÃO faz:**
- Não tem autenticação server-side (SSR) — toda auth é no client
- Não tem refresh token — ao expirar o JWT (8h), você é redirecionado ao login
- Não tem notificações em tempo real — a tela não atualiza sozinha (recarregue manualmente)
- Não tem tela de WhatsApp/agente IA — ficam para fases futuras

---

## 2. Como rodar localmente

### Pré-requisitos

- Node.js 18+ instalado (`node --version` no terminal)
- Backend rodando em `https://localhost:7100` (ver `TUTORIAL_BACKEND.md`)

### Passo 1 — Entrar na pasta

```powershell
cd "C:\Users\iagao\OneDrive\Desktop\Gas Distribuitor\FrontEnd\gas-distributor-frontend"
```

### Passo 2 — Instalar dependências (só na primeira vez)

```bash
npm install
```

### Passo 3 — Verificar o arquivo `.env.local`

O arquivo `.env.local` deve existir na raiz com:

```
NEXT_PUBLIC_API_URL=https://localhost:7100
```

Se não existir, crie-o copiando de `.env.example`.

### Passo 4 — Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

O terminal exibirá:
```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

Acesse `http://localhost:3000` no navegador. Você será redirecionado para `/login`.

### Parar o servidor

`Ctrl + C` no terminal.

---

## 3. Estrutura de pastas explicada

```
src/
├── app/                          → Roteamento (Next.js App Router)
│   ├── layout.tsx                → Layout raiz: HTML, fontes, Providers
│   ├── page.tsx                  → Rota / → redireciona para /dashboard
│   ├── providers.tsx             → QueryClientProvider + AuthProvider + Toaster
│   │
│   ├── (auth)/                   → Grupo de rotas SEM sidebar (login)
│   │   └── login/page.tsx        → Tela de login
│   │
│   └── (app)/                    → Grupo de rotas COM auth guard + sidebar
│       ├── layout.tsx            → Monta AuthGuard + Sidebar + Topbar
│       ├── dashboard/page.tsx    → /dashboard
│       ├── clientes/page.tsx     → /clientes
│       ├── pedidos/page.tsx      → /pedidos
│       ├── estoque/page.tsx      → /estoque
│       └── entregadores/page.tsx → /entregadores
│
├── components/
│   ├── ui/                       → Componentes "burros": Button, Input, Modal, Table, etc.
│   ├── layout/                   → Sidebar, Topbar, AuthGuard
│   └── features/                 → Componentes com lógica de negócio por domínio
│       ├── clientes/ClienteForm.tsx
│       ├── pedidos/PedidoForm.tsx + StatusActions.tsx
│       ├── estoque/MovimentacaoForm.tsx
│       └── entregadores/EntregadorForm.tsx
│
├── lib/
│   ├── api/                      → Módulos de chamadas HTTP (1 arquivo por domínio)
│   │   ├── client.ts             → Instância axios + interceptors
│   │   ├── unwrap.ts             → Abre ApiResponse<T> e lança ApiError
│   │   └── *.api.ts              → Funções de chamada por endpoint
│   ├── auth/
│   │   ├── token.ts              → getToken / setToken / clearToken (localStorage)
│   │   └── AuthContext.tsx       → Provider de auth + useAuth()
│   ├── query/
│   │   ├── queryClient.ts        → Configuração do React Query
│   │   └── keys.ts               → Query key factory (queryKeys.X.list(...))
│   └── hooks/                    → Hooks de React Query por domínio
│       ├── useClientes.ts
│       ├── usePedidos.ts
│       ├── useEstoque.ts
│       └── useEntregadores.ts
│
├── types/                        → Tipos TypeScript (espelham DTOs do backend)
│   ├── api.ts                    → ApiResponse<T>, PagedResult<T>, ApiError
│   ├── auth.ts                   → LoginDto, UsuarioDto, JwtPayload...
│   ├── cliente.ts
│   ├── pedido.ts                 → inclui os enums StatusPedido, TipoBotijao...
│   ├── estoque.ts
│   └── entregador.ts
│
├── constants/
│   ├── routes.ts                 → ROUTES = { login, dashboard, clientes, ... }
│   └── enums.ts                  → Arrays { value, label } para <Select>
│
└── lib/utils/
    ├── cn.ts                     → clsx + tailwind-merge
    ├── format.ts                 → formatBRL, formatDataBR, formatTelefone
    └── enums.ts                  → Labels e cores por enum (statusPedidoLabel, etc.)
```

### Regra de fluxo de importação

```
app/ → components/ → lib/
```

Nunca importar de `app/` dentro de `components/` ou `lib/`.

---

## 4. Como funciona a autenticação

### Fluxo de login

```
Usuário preenche formulário em /login
  → useAuth().login(dto)
    → authApi.login(dto) → POST /api/auth/login
      → recebe { token, expiraEm, usuario }
        → setToken(token)  [salva em localStorage["gd_token"]]
        → setState({ user: decodedUser, status: "authenticated" })
  → router.push("/dashboard")
```

### Como o token é guardado

- **Chave no localStorage:** `gd_token`
- **Onde ler/escrever:** somente via `src/lib/auth/token.ts`
- **Formato:** JWT Bearer
- **Validade:** 8 horas (configurado no backend)

### Como as rotas protegidas funcionam

Todas as rotas dentro de `(app)/` passam pelo `AuthGuard`:

1. `AuthGuard` lê o token do localStorage e tenta decodificar com `jwt-decode`
2. Se o token não existir ou estiver expirado → redireciona para `/login`
3. Se estiver válido → renderiza a página

### O que acontece quando o token expira durante o uso

O interceptor do axios (`lib/api/client.ts`) detecta a resposta `401 Unauthorized` do backend e:
1. Apaga o token (`clearToken()`)
2. Faz `window.location.href = "/login"` (hard redirect, sem React)

---

## 5. Como funciona a comunicação com o backend

### Instância axios

Toda chamada HTTP passa por `lib/api/client.ts`:

```typescript
// Criado uma vez, compartilhado por todos os módulos *.api.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // lê do .env.local
  headers: { "Content-Type": "application/json" },
});
```

### Interceptors

**Request:** injeta o token JWT automaticamente em todo request:
```typescript
Authorization: Bearer <token_do_localStorage>
```

**Response:** se receber 401, limpa o token e redireciona para `/login`.

### Desempacotando a resposta (`unwrap`)

O backend devolve sempre:
```json
{ "success": true, "data": {...}, "message": "...", "errors": null }
```

A função `unwrap<T>` (`lib/api/unwrap.ts`) abre esse envelope:
- Se `success === true` → retorna `data` direto
- Se `success === false` → lança `ApiError` com a mensagem e erros

Os componentes nunca veem o envelope, apenas os dados prontos.

### Módulos de API

Cada domínio tem seu arquivo em `lib/api/`:

```typescript
// Exemplo: lib/api/clientes.api.ts
export const clientesApi = {
  list: (query) => unwrap(api.get("/api/clientes", { params: query })),
  criar: (dto)  => unwrap(api.post("/api/clientes", dto)),
  // ...
};
```

### Hooks React Query

Os módulos de API são chamados exclusivamente via hooks em `lib/hooks/`:

```typescript
// Leitura de dados
const { data, isLoading } = useClientes({ page: 1, nome: "Maria" });

// Mutations (criar/atualizar/deletar)
const criar = useCriarCliente();
await criar.mutateAsync(dto);
// → automáticamente invalida o cache de clientes e exibe toast de sucesso/erro
```

---

## 6. Telas e funcionalidades

### 6.1 Login

**Rota:** `/login`

**O que tem:**
- Campo slug da distribuidora (ex: `belem-gas`)
- Campo e-mail e senha
- Botão "Entrar"
- Link "Cadastrar nova distribuidora" → abre modal de registro

**Validação client-side:**
- Slug: letras minúsculas, números, hífens; mínimo 2 caracteres
- E-mail: formato válido
- Senha: mínimo 6 caracteres
- Registro: senha deve ter mínimo 8 caracteres

**O que acontece no sucesso:** redireciona para `/dashboard`.

---

### 6.2 Dashboard

**Rota:** `/dashboard`

**O que tem:**
- Contadores de pedidos do dia por status (Recebido, Confirmado, Em Rota, Entregue, Cancelado)
- 3 cards de estoque (P13, P20, P45) com: cheios / vazios / reserva
- Aviso visual de "Estoque baixo" quando cheios < 5
- Tabela com os 10 primeiros pedidos do dia
- Links rápidos para as outras seções

**Dados carregados:**
- `GET /api/pedidos/hoje` → pedidos do dia
- `GET /api/estoque` → estoque atual

---

### 6.3 Clientes

**Rota:** `/clientes`

**O que tem:**
- Busca por nome (tecla Enter ou botão Buscar)
- Tabela com: Nome, Telefone, Bairro, Cidade, Status (Ativo/Inativo)
- Paginação (20 por página)
- Botão "Novo cliente" → abre modal de criação
- Ícone de editar (lápis) → abre modal com dados preenchidos
- Ícone de desativar (lixeira) → confirmação via `window.confirm` → soft delete

**Campos do formulário:**
- Nome *(obrigatório)*
- Telefone *(obrigatório, 10-11 dígitos, só números)*
- Endereço *(obrigatório)*
- Complemento *(opcional)*
- Bairro *(obrigatório)*
- Cidade *(obrigatório)*
- Observações *(opcional)*

**Importante:** desativar um cliente não apaga o histórico de pedidos.

---

### 6.4 Pedidos

**Rota:** `/pedidos`

**O que tem:**
- Filtro por status
- Tabela com: Cliente, Produto, Valor, Pagamento, Canal, Status, Entregador, Data, Ações
- Botão "Novo pedido" → modal

**Formulário de novo pedido:**
1. Busque o cliente pelo telefone (clique na lupa)
2. Selecione: tipo de botijão, quantidade, valor, forma de pagamento, canal
3. Opcionalmente: data de entrega prevista, observações

**Botões de ação em cada linha (StatusActions):**

| Status atual | Botão disponível | O que acontece |
|---|---|---|
| Recebido | Confirmar | Muda para Confirmado |
| Confirmado | Enviar p/ rota | Abre modal para atribuir entregador → muda para EmRota |
| EmRota | Marcar entregue | Abre modal para confirmar pagamento → muda para Entregue |
| Qualquer (exceto Entregue/Cancelado) | Cancelar | Confirma e cancela |

**Atenção:** quando muda para `EmRota`, o backend **automaticamente** desconta do estoque. Você não precisa fazer nada manualmente.

---

### 6.5 Estoque

**Rota:** `/estoque`

**O que tem:**
- 3 cards com cheios/vazios/reserva por tipo de botijão (P13, P20, P45)
- Timestamp da última atualização
- Botão "Registrar movimentação" → modal
- Tabela de histórico paginada com filtro por tipo

**Formulário de movimentação:**
- Tipo de botijão: P13, P20 ou P45
- Tipo de movimentação:
  - **Entrada Cheia:** chegou botijão cheio do fornecedor → soma em `quantidadeCheia`
  - **Saída Cheia:** saiu botijão cheio (entrega manual) → desconta de `quantidadeCheia`
  - **Retorno Vazia:** voltou botijão vazio do cliente → soma em `quantidadeVazia`
  - **Saída Vazia:** mandou botijão vazio para o fornecedor → desconta de `quantidadeVazia`
- Quantidade *(obrigatório, mínimo 1)*
- Observação *(opcional)*

---

### 6.6 Entregadores

**Rota:** `/entregadores`

**O que tem:**
- Checkbox "Somente ativos" (ativado por padrão)
- Tabela com: Nome, Telefone, CNH, Status, Ações
- Botão "Novo entregador" → modal
- Editar / Desativar

**Campos do formulário:**
- Nome *(obrigatório)*
- Telefone *(obrigatório, 10-11 dígitos)*
- CNH *(opcional)*

---

## 7. Guia de manutenção

### 7.1 Adicionar uma nova tela/rota

**Exemplo: criar tela `/relatorios`**

1. Criar o arquivo de página:
```
src/app/(app)/relatorios/page.tsx
```

2. Adicionar `"use client"` no topo (todas as páginas do `(app)` são client components).

3. Adicionar a rota em `src/constants/routes.ts`:
```typescript
export const ROUTES = {
  // ...
  relatorios: "/relatorios",
} as const;
```

4. Adicionar o link na sidebar em `src/components/layout/Sidebar.tsx`:
```typescript
{ href: ROUTES.relatorios, label: "Relatórios", icon: BarChart },
```

A rota automaticamente herda o layout da sidebar + auth guard (por estar dentro de `(app)/`).

---

### 7.2 Adicionar um novo campo ao formulário

**Exemplo: adicionar campo `cep` ao ClienteForm**

1. Abrir `src/types/cliente.ts` e adicionar o campo:
```typescript
export interface ClienteDto {
  // ...
  cep?: string | null;
}

export interface CriarClienteDto {
  // ...
  cep?: string;
}
```

2. Abrir `src/components/features/clientes/ClienteForm.tsx` e:
   - Adicionar ao schema zod: `cep: z.string().length(8).optional()`
   - Adicionar o campo `<Input>` no JSX
   - Incluir `cep` no objeto enviado ao `onSubmit`

3. Se o backend não retorna `cep` ainda, apenas o tipo frontend precisa mudar. Quando o backend adicionar o campo, o tipo reflete automaticamente.

---

### 7.3 Adicionar um novo endpoint da API

**Exemplo: endpoint `GET /api/relatorios/resumo`**

1. Criar o tipo de resposta em `src/types/` (ex: `relatorio.ts`):
```typescript
export interface ResumoDto {
  totalPedidos: number;
  totalFaturamento: number;
}
```

2. Criar o módulo de API em `src/lib/api/relatorios.api.ts`:
```typescript
import api from "./client";
import { unwrap } from "./unwrap";
import type { ResumoDto } from "@/types/relatorio";

export const relatoriosApi = {
  resumo: () => unwrap<ResumoDto>(api.get("/api/relatorios/resumo")),
};
```

3. Adicionar a query key em `src/lib/query/keys.ts`:
```typescript
relatorios: {
  resumo: ["relatorios", "resumo"] as const,
},
```

4. Criar o hook em `src/lib/hooks/useRelatorios.ts`:
```typescript
import { useQuery } from "@tanstack/react-query";
import { relatoriosApi } from "@/lib/api/relatorios.api";
import { queryKeys } from "@/lib/query/keys";

export function useResumo() {
  return useQuery({
    queryKey: queryKeys.relatorios.resumo,
    queryFn: () => relatoriosApi.resumo(),
  });
}
```

5. Usar no componente:
```typescript
const { data, isLoading } = useResumo();
```

---

### 7.4 Adicionar ou alterar um enum

**Exemplo: adicionar canal `App` ao `CanalPedido`**

1. Atualizar o tipo em `src/types/pedido.ts`:
```typescript
export type CanalPedido = "WhatsApp" | "Web" | "Telefone" | "App";
```

2. Atualizar o array de options em `src/constants/enums.ts`:
```typescript
export const CANAL_PEDIDO = [
  // ...
  { value: "App", label: "App" },
] as const;
```

3. Se o enum tem cor/badge, atualizar `src/lib/utils/enums.ts`.

> ⚠️ Só adicione o enum no frontend quando o backend também suportar o novo valor. O JSON precisa corresponder exatamente.

---

### 7.5 Mudar a URL do backend

**Desenvolvimento:**
Edite `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5100
```

Reinicie o servidor (`npm run dev`).

**Produção:**
Configure a variável de ambiente `NEXT_PUBLIC_API_URL` no seu provedor de hospedagem (Vercel, Railway, etc.) com a URL pública do backend.

> ⚠️ Variáveis `NEXT_PUBLIC_*` são incorporadas no bundle em tempo de build. Se trocar a URL, faça um novo build (`npm run build`).

---

### 7.6 Adicionar nova dependência

Antes de instalar qualquer biblioteca nova:
1. Verifique se já tem uma lib na stack que faz o mesmo (ex: se precisa de formatação de data, verifique `date-fns` antes de instalar `moment`)
2. Instale: `npm install nome-da-lib`
3. Atualize o `PLAN.md` na seção "Stack travada" com a justificativa

---

## 8. Arquitetura e decisões técnicas

### Por que Next.js App Router?

O App Router permite separar rotas por grupos com layouts diferentes — `(auth)` sem sidebar, `(app)` com sidebar — de forma nativa, sem roteadores manuais.

### Por que React Query?

Gerencia cache de server state automaticamente: enquanto você naviga entre telas, os dados não precisam ser refetched se ainda estão "frescos" (30 segundos por padrão). Mutations invalidam automaticamente os caches afetados.

### Por que token no localStorage?

Simples e funcional para um app interno. Trade-off aceito na fase 1: vulnerável a XSS, mas mais simples que cookies httpOnly + endpoint de refresh. A fase 2 prevê migração para cookies httpOnly.

### Por que não Redux/Zustand?

Estado de UI fica em `useState` local. Estado de servidor fica no React Query. Não há estado global complexo que justifique uma store.

### Por que zodResolver + react-hook-form?

- `react-hook-form` tem performance superior ao Formik (renders mínimos)
- `zod` dá tipagem TypeScript automática a partir do schema de validação
- Os schemas espelham as validações do FluentValidation do backend, criando dupla proteção

### Por que enums como strings?

O backend serializa enums como strings JSON (ex: `"P13"`, `"EmRota"`). O frontend usa union types de strings que são 100% type-safe:
```typescript
type StatusPedido = "Recebido" | "Confirmado" | "EmRota" | "Entregue" | "Cancelado";
```

Se o backend mudar a serialização para inteiros, basta atualizar os tipos — nenhuma lógica de mapeamento.

---

## 9. Fluxo de dados ponta a ponta

**Exemplo: criar um novo pedido**

```
1. Usuário clica "Novo pedido" em /pedidos
   → useState: setModalOpen(true)

2. PedidoForm renderiza
   → useForm com zodResolver(schema)

3. Usuário digita telefone e clica na lupa
   → clientesApi.getByTelefone(tel) → GET /api/clientes/telefone/{tel}
   → backend retorna ClienteDto
   → setCliente(dto) → card verde aparece

4. Usuário preenche o restante e clica "Criar pedido"
   → handleSubmit do react-hook-form valida com zod
   → onSubmit(dto) chamado
   → useCriarPedido().mutateAsync(dto) → POST /api/pedidos

5. axios request interceptor injeta Authorization: Bearer <token>

6. Backend processa, retorna { success: true, data: PedidoDto }

7. unwrap<PedidoDto>() desempacota e retorna PedidoDto

8. useMutation onSuccess:
   → queryClient.invalidateQueries(queryKeys.pedidos.all)
   → toast.success("Pedido criado com sucesso!")
   → modal fecha

9. React Query refaz o GET /api/pedidos com os filtros atuais
   → tabela atualiza automaticamente
```

---

## 10. Variáveis de ambiente

| Variável | Arquivo | Uso |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `.env.local` | URL base do backend |

**`.env.local`** — não commitado no Git (incluído no `.gitignore` do Next.js automaticamente).
**`.env.example`** — template versionado, sem valores reais.

---

## 11. Deploy

### Vercel (recomendado)

1. Push o código para um repositório GitHub
2. Acesse [vercel.com](https://vercel.com) → "Add New Project" → selecione o repositório
3. Em "Environment Variables", adicione:
   ```
   NEXT_PUBLIC_API_URL = https://sua-api.railway.app
   ```
4. Clique em "Deploy"

O Vercel detecta automaticamente que é um projeto Next.js.

> ⚠️ Certifique-se de que o backend em produção tem `CORS_ORIGINS` configurado com a URL do Vercel.

### Outros provedores

```bash
# Gerar build de produção
npm run build

# Iniciar servidor de produção
npm start
```

O servidor sobe em `http://localhost:3000` (ou porta configurada via `PORT`).

---

## 12. Problemas comuns e soluções

### "Não consigo fazer login — network error"

Verifique:
1. O backend está rodando? (`dotnet run --project src/GasDistributor.API`)
2. `.env.local` existe com `NEXT_PUBLIC_API_URL=https://localhost:7100`?
3. O navegador está bloqueando conexão HTTPS com certificado self-signed? → Abra `https://localhost:7100/swagger` no navegador, aceite o certificado, depois volte ao frontend.

### "Credenciais inválidas" mas tenho certeza que estão certas

1. O `tenantSlug` está exatamente igual ao registrado? (case-sensitive, sem espaços)
2. O backend retorna `401` ou `400`? (ver DevTools → Network)
3. O usuário está ativo no banco?

### A tela não atualiza depois de criar/editar

Isso não deveria acontecer pois as mutations invalidam o cache do React Query. Se acontecer:
1. Abra DevTools → aba React Query Devtools (ícone no canto inferior da tela em dev)
2. Verifique se a query key está sendo invalidada no `onSuccess` da mutation

### "Estoque insuficiente" ao avançar pedido para Em Rota

O backend recusa quando não há botijões suficientes. Registre uma entrada de estoque primeiro:
- Ir em Estoque → "Registrar movimentação"
- Tipo: Entrada Cheia, quantidade desejada

### Redirecionamento em loop para /login

Ocorre quando o token está inválido ou mal formado. Solução:
1. Abra DevTools → Application → Local Storage
2. Remova a chave `gd_token`
3. Recarregue a página e faça login novamente

### npm run dev não inicia

```bash
# Limpar cache do Next.js
rm -rf .next
npm run dev
```

### Erro de CORS no browser

O backend precisa liberar a origem do frontend:
- Em desenvolvimento: `CORS_ORIGINS=http://localhost:3000` no `.env` do backend
- Em produção: `CORS_ORIGINS=https://seu-frontend.vercel.app`

---

*Documento gerado em 29/04/2026. Para dúvidas técnicas, abra uma nova sessão do Claude Code citando `CLAUDE.md`, `TUTORIAL_BACKEND.md` e `PLAN.md`.*
