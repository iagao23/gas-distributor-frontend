# PLAN.md — GasDistributor Frontend

Plano executável de implementação do frontend. Lê o `CLAUDE.md` (raiz do backend) e o `TUTORIAL_BACKEND.md` antes de começar.

> **Regra de ouro**: Stack travada. Nada de Redux, MUI, shadcn, Chakra ou outras libs pesadas sem decisão explícita. KISS na fase 1.

---

## 1. O que é

Frontend web do GasDistributor — painel operacional da distribuidora. Consome a API REST em `https://localhost:7100` (dev) ou Railway (prod). SPA renderizada via Next.js App Router, com auth por JWT no `localStorage`.

Telas previstas na fase 1:

| Rota | O que faz |
|---|---|
| `/login` | slug + email + senha → JWT |
| `/` (dashboard) | KPIs do dia + estoque por tipo + pedidos do dia |
| `/clientes` | lista paginada, busca, criar/editar/desativar |
| `/pedidos` | lista filtrada por status, criar pedido, mudar status, atribuir entregador |
| `/estoque` | níveis P13/P20/P45 + registrar movimentação + histórico |
| `/entregadores` | lista, criar, editar, desativar |

---

## 2. Stack travada (não trocar sem decisão explícita do dono)

| Camada | Tech | Versão |
|---|---|---|
| Framework | Next.js (App Router) | 14.2.x |
| Linguagem | TypeScript | 5.x |
| Estilo | Tailwind CSS | 3.4.x |
| HTTP client | axios | ^1.7 |
| Server state | @tanstack/react-query | ^5.x |
| Forms | react-hook-form | ^7.x |
| Validação de form | zod + @hookform/resolvers | ^3.x |
| Toasts | sonner | ^1.x |
| Ícones | lucide-react | ^0.4xx |
| Datas | date-fns | ^3.x |
| JWT decode | jwt-decode | ^4.x |
| Class merge | clsx + tailwind-merge | ^2.x |

**Nada de**: Redux, Zustand, MUI, shadcn-cli, Chakra, styled-components, axios-retry, SWR (já temos React Query), Formik (já temos RHF).

---

## 3. Estrutura de pastas

```
gas-distributor-frontend/
├── .env.local                  # NEXT_PUBLIC_API_URL=https://localhost:7100
├── .env.example                # template versionado
├── CLAUDE.md                   # já existe (backend)
├── TUTORIAL_BACKEND.md         # já existe
├── PLAN.md                     # este arquivo
├── README.md
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
│
└── src/
    ├── app/
    │   ├── layout.tsx                      # root: <html>, fontes, providers
    │   ├── globals.css
    │   ├── providers.tsx                   # client wrapper: QueryClientProvider + AuthProvider + Toaster
    │   │
    │   ├── (auth)/                         # route group sem layout autenticado
    │   │   └── login/
    │   │       └── page.tsx
    │   │
    │   └── (app)/                          # route group autenticado (com sidebar)
    │       ├── layout.tsx                  # auth guard + Sidebar + Topbar
    │       ├── page.tsx                    # dashboard /
    │       ├── clientes/
    │       │   └── page.tsx
    │       ├── pedidos/
    │       │   └── page.tsx
    │       ├── estoque/
    │       │   └── page.tsx
    │       └── entregadores/
    │           └── page.tsx
    │
    ├── components/
    │   ├── ui/                             # primitivos burros e reutilizáveis
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Select.tsx
    │   │   ├── Textarea.tsx
    │   │   ├── Label.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Table.tsx                   # <Table>, <THead>, <TR>, <TD>
    │   │   ├── Badge.tsx                   # status colorido
    │   │   ├── Card.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── Pagination.tsx
    │   │   ├── Skeleton.tsx
    │   │   └── Spinner.tsx
    │   │
    │   ├── layout/
    │   │   ├── Sidebar.tsx
    │   │   ├── Topbar.tsx
    │   │   └── AuthGuard.tsx               # client component que redireciona se não logado
    │   │
    │   └── features/                       # componentes amarrados a um domínio
    │       ├── clientes/
    │       │   ├── ClienteForm.tsx
    │       │   └── ClienteTable.tsx
    │       ├── pedidos/
    │       │   ├── PedidoForm.tsx
    │       │   ├── PedidoTable.tsx
    │       │   └── StatusActions.tsx       # botões de mudar status
    │       ├── estoque/
    │       │   ├── EstoqueCards.tsx
    │       │   ├── MovimentacaoForm.tsx
    │       │   └── MovimentacaoTable.tsx
    │       └── entregadores/
    │           ├── EntregadorForm.tsx
    │           └── EntregadorTable.tsx
    │
    ├── lib/
    │   ├── api/
    │   │   ├── client.ts                   # instância axios + interceptors
    │   │   ├── unwrap.ts                   # helper que abre ApiResponse<T>
    │   │   ├── auth.api.ts
    │   │   ├── clientes.api.ts
    │   │   ├── pedidos.api.ts
    │   │   ├── estoque.api.ts
    │   │   └── entregadores.api.ts
    │   │
    │   ├── auth/
    │   │   ├── AuthContext.tsx             # provider + useAuth()
    │   │   └── token.ts                    # get/set/remove no localStorage
    │   │
    │   ├── query/
    │   │   ├── queryClient.ts              # config do React Query
    │   │   └── keys.ts                     # query key factory (queryKeys.clientes.list({...}))
    │   │
    │   ├── hooks/                          # hooks de React Query por feature
    │   │   ├── useClientes.ts
    │   │   ├── usePedidos.ts
    │   │   ├── useEstoque.ts
    │   │   └── useEntregadores.ts
    │   │
    │   └── utils/
    │       ├── cn.ts                       # clsx + tailwind-merge
    │       ├── format.ts                   # currency, telefone, data BR
    │       └── enums.ts                    # labels e cores por enum
    │
    ├── types/
    │   ├── api.ts                          # ApiResponse<T>, PagedResult<T>
    │   ├── auth.ts                         # LoginDto, RegistroDto, UsuarioDto, JwtPayload
    │   ├── cliente.ts
    │   ├── pedido.ts
    │   ├── estoque.ts
    │   └── entregador.ts
    │
    └── constants/
        ├── routes.ts                       # paths como constantes
        └── enums.ts                        # const arrays para selects
```

**Por que essa divisão**:
- `app/` é só roteamento, sem lógica.
- `components/ui/` é burro, sem regra de negócio. Reutilizável em qualquer feature.
- `components/features/<dominio>/` casa com a estrutura do backend (`Cliente`, `Pedido`, etc.).
- `lib/api/` espelha cada controller do backend. Função 1:1 com endpoint.
- `lib/hooks/` empacota cada chamada de API num hook React Query (cache, refetch, invalidate).
- `types/` espelha os DTOs do `Domain/DTOs` do backend.

---

## 4. Decisões arquiteturais 🔒

### 4.1 App Router + Route Groups
- `(auth)` para `/login` (sem sidebar).
- `(app)` para tudo que precisa de auth (com sidebar + topbar + guard).
- Layout do `(app)` é **client component** com auth guard. Sem SSR autenticado nessa fase — KISS, redirect via `useEffect`.

### 4.2 Token JWT no localStorage
- Chave: `gd_token`. Único campo persistido.
- Dados do usuário derivam do `jwt-decode` em cima do token.
- Trade-off aceito: localStorage é vulnerável a XSS, mas o app é interno e a fase 1 não justifica HttpOnly cookies + endpoint de refresh. Documentar para fase 2.
- **Nunca** ler o token via `document.cookie`. Sempre via `lib/auth/token.ts`.

### 4.3 React Query como única fonte de server state
- Sem Redux/Zustand. Estado de UI fica em `useState` local; estado do servidor fica no React Query.
- `staleTime` default: 30 segundos. `gcTime`: 5 minutos.
- `refetchOnWindowFocus`: false (evita ruído).
- Toda mutation invalida as queries afetadas. Padrão: `queryClient.invalidateQueries({ queryKey: queryKeys.pedidos.all })`.

### 4.4 Cliente HTTP centralizado
- **Único** lugar que importa `axios` é `lib/api/client.ts`. Os módulos `*.api.ts` consomem essa instância.
- Interceptor de **request**: anexa `Authorization: Bearer <token>` se houver.
- Interceptor de **response**: 401 → limpa token + dispara redirect para `/login`. Outros erros caem no `.catch` do React Query.
- **Unwrap obrigatório**: o backend devolve `{ success, data, message, errors }`. O helper `unwrap<T>()` retorna `data` se `success=true` e dá `throw new ApiError(message, errors)` caso contrário. Componentes nunca veem o envelope.

### 4.5 Enums como string literais
- O backend serializa enums como string (ex: `"P13"`, `"WhatsApp"`, `"Confirmado"`).
- Tipos TS são unions de literais: `type StatusPedido = "Recebido" | "Confirmado" | "EmRota" | "Entregue" | "Cancelado"`.
- `constants/enums.ts` exporta arrays `[{ value: "P13", label: "P13 (13kg)" }]` para uso em `<Select>`.
- Cores e ícones de status ficam em `lib/utils/enums.ts` (`statusBadgeColor("EmRota") → "bg-blue-100 text-blue-800"`).

### 4.6 Datas em UTC no fio, fuso BR no display
- Backend manda/recebe ISO 8601 UTC (sufixo `Z`).
- `lib/utils/format.ts` tem `formatDataBR(iso)`, `formatDataHoraBR(iso)` usando `date-fns` + `date-fns-tz` (ou apenas `toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })` — preferir o segundo, sem dep extra).
- Inputs `datetime-local` enviam local; converter para UTC antes do POST.

### 4.7 Forms com react-hook-form + zod
- Cada form tem um schema zod no mesmo arquivo (`ClienteForm.tsx` define `clienteSchema`).
- `zodResolver(clienteSchema)` no `useForm`.
- Validações espelham as do backend (FluentValidation): `nome` 2-120 chars, `telefone` regex BR, etc.
- Erros do servidor (campo `errors[]` da `ApiResponse`) são exibidos via toast — não tentar mapear em `setError` por campo na fase 1.

### 4.8 ApiResponse e PagedResult como tipos genéricos
```ts
type ApiResponse<T> = { success: boolean; data: T | null; message: string; errors: string[] | null };
type PagedResult<T> = { items: T[]; page: number; pageSize: number; totalCount: number; totalPages: number };
```

### 4.9 Sem SSR de dados autenticados
- Todas as páginas do `(app)` são client components (`"use client"`).
- Fetch acontece via React Query no client, depois que o auth guard validou o token.
- Trade-off: SEO zero, mas é app interno — não importa.

### 4.10 Variável de ambiente única
- `NEXT_PUBLIC_API_URL` — base do backend. Default: `https://localhost:7100`.
- Em prod, apontar para o domínio do Railway.
- Nada de hardcoded URLs. Nunca.

---

## 5. Convenções de código

### 5.1 Componentes
- **Server components por default**. Marcar `"use client"` só quando precisar (state, effects, event handlers, hooks de React Query, RHF).
- Um componente por arquivo. Nome do arquivo = nome do componente em `PascalCase.tsx`.
- Props tipadas como `interface XProps`. Sem `React.FC`.
- Default export para componentes de página. Named exports para tudo o mais.

### 5.2 Naming
- Hooks: `useXxx`. Hooks de React Query: `useClientes`, `useCliente(id)`, `useCriarCliente`, `useAtualizarCliente`, `useDesativarCliente`.
- Funções de API: `clientesApi.list()`, `clientesApi.getById(id)`, `clientesApi.criar(dto)`. Cada `*.api.ts` exporta um objeto.
- Tipos de DTO espelham o backend exatamente: `ClienteDto`, `CriarClienteDto`, `AtualizarClienteDto`.

### 5.3 Idioma
- **Domínio em português** (igual ao backend): `Cliente`, `Pedido`, `Entregador`, `Estoque`, `Movimentacao`.
- **Infra em inglês**: `Button`, `Modal`, `useQuery`, `Pagination`, `EmptyState`.
- Strings de UI **sempre em português**.

### 5.4 Classes Tailwind
- Usar `cn(...)` (clsx + tailwind-merge) para condicionais.
- Sem `@apply` global. Apenas Tailwind no JSX.
- Variantes de Button via prop `variant: "primary" | "secondary" | "danger" | "ghost"`. Implementação com função `cn` + map de classes — sem CVA na fase 1.

### 5.5 Imports
- Alias `@/*` → `src/*` (configurar no `tsconfig.json`).
- Ordem: libs externas → `@/lib` → `@/components` → `@/types` → relativos.

### 5.6 O que NÃO fazer
- Não chamar `fetch` ou `axios` fora de `lib/api/`.
- Não acessar `localStorage` fora de `lib/auth/token.ts`.
- Não criar `useState` para dados que vêm do servidor — usar React Query.
- Não duplicar tipos de DTO entre `types/` e componentes.
- Não interpolar dados do usuário em strings de query — sempre params do axios.
- Não usar `any`. Se precisar, comentar o porquê.
- Não criar "wrappers" de Button/Input que só repassam props sem agregar nada.
- Não importar coisa de `app/` em `components/`. Fluxo é unidirecional: `app/` → `components/` → `lib/`.

---

## 6. Auth — como funciona

```
┌─────────────────────────────────────────────────────────────┐
│  Usuário abre /                                             │
│           │                                                 │
│           ▼                                                 │
│  app/(app)/layout.tsx (client)                              │
│    └─ <AuthGuard>                                           │
│         ├─ lê token do localStorage via getToken()          │
│         ├─ se null → router.replace("/login")               │
│         ├─ se expirado (jwt-decode + checa exp) → idem      │
│         └─ se ok → setUser(decoded) + renderiza children    │
└─────────────────────────────────────────────────────────────┘
```

### 6.1 `lib/auth/token.ts`
```ts
const KEY = "gd_token";
export const getToken = () => typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
export const setToken = (t: string) => localStorage.setItem(KEY, t);
export const clearToken = () => localStorage.removeItem(KEY);
```

### 6.2 `lib/auth/AuthContext.tsx`
- Provider envolve a app no `providers.tsx`.
- Estado: `{ user: UsuarioDto | null, status: "loading" | "authenticated" | "unauthenticated" }`.
- No mount, decodifica o token. Se expirado, limpa. Se ok, popula `user`.
- Exporta `useAuth()` com `{ user, login(dto), logout() }`.
- `login()` chama `authApi.login()`, salva token, decodifica, atualiza estado, e o componente que chamou faz `router.push("/")`.
- `logout()` chama `clearToken()`, limpa estado, `queryClient.clear()`, `router.replace("/login")`.

### 6.3 `components/layout/AuthGuard.tsx`
- `"use client"`. Lê `useAuth()`.
- `status === "loading"` → renderiza `<Spinner />` fullscreen.
- `status === "unauthenticated"` → `useEffect(() => router.replace("/login"))` + `null`.
- `status === "authenticated"` → `<>{children}</>`.

### 6.4 Interceptor de 401
- `lib/api/client.ts` tem response interceptor: se `error.response?.status === 401`, dispara `clearToken()` e `window.location.href = "/login"` (hard redirect, fora do React).
- Justificativa: simples e efetivo. Sessão acabou, recomeça do zero.

---

## 7. Cliente HTTP — design

### 7.1 `lib/api/client.ts`
```ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const t = getToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      clearToken();
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);
```

### 7.2 `lib/api/unwrap.ts`
```ts
export class ApiError extends Error {
  constructor(msg: string, public errors: string[] = []) { super(msg); }
}

export async function unwrap<T>(p: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> {
  const { data } = await p;
  if (!data.success || data.data === null) {
    throw new ApiError(data.message ?? "Erro", data.errors ?? []);
  }
  return data.data;
}
```

### 7.3 Exemplo: `lib/api/clientes.api.ts`
```ts
export const clientesApi = {
  list: (q: ListClientesQuery) => unwrap<PagedResult<ClienteDto>>(api.get("/api/clientes", { params: q })),
  getById: (id: string) => unwrap<ClienteDto>(api.get(`/api/clientes/${id}`)),
  getByTelefone: (tel: string) => unwrap<ClienteDto>(api.get(`/api/clientes/telefone/${tel}`)),
  criar: (dto: CriarClienteDto) => unwrap<ClienteDto>(api.post("/api/clientes", dto)),
  atualizar: (id: string, dto: AtualizarClienteDto) => unwrap<ClienteDto>(api.put(`/api/clientes/${id}`, dto)),
  desativar: (id: string) => unwrap<void>(api.delete(`/api/clientes/${id}`)),
};
```

### 7.4 Exemplo de hook React Query
```ts
// lib/hooks/useClientes.ts
export const useClientes = (q: ListClientesQuery) =>
  useQuery({
    queryKey: queryKeys.clientes.list(q),
    queryFn: () => clientesApi.list(q),
  });

export const useCriarCliente = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clientesApi.criar,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.clientes.all }),
  });
};
```

---

## 8. Passos de implementação (executar em ordem)

> Cada passo termina com um comando de validação. Não pular.

### Passo 1 — Setup de dependências
```bash
npm install axios @tanstack/react-query @tanstack/react-query-devtools \
  react-hook-form @hookform/resolvers zod \
  sonner lucide-react jwt-decode \
  clsx tailwind-merge date-fns
```
Validar: `npm run dev` sobe sem erro.

### Passo 2 — Configuração base
- Criar `.env.local` com `NEXT_PUBLIC_API_URL=https://localhost:7100`.
- Criar `.env.example` espelhando.
- Adicionar `paths: { "@/*": ["./src/*"] }` no `tsconfig.json` (verificar se já está).
- Limpar boilerplate em `app/page.tsx` e `app/globals.css` (deixar só `@tailwind base/components/utilities`).

Validar: `import { x } from "@/lib/..."` é reconhecido pelo TS.

### Passo 3 — Tipos e constantes
- `types/api.ts`: `ApiResponse<T>`, `PagedResult<T>`, `ApiError`.
- `types/auth.ts`: `LoginDto`, `RegistrarDistribuidoraDto`, `RegistroUsuarioDto`, `UsuarioDto`, `LoginResponseDto`, `JwtPayload`, `PerfilUsuario`.
- `types/cliente.ts`: `ClienteDto`, `CriarClienteDto`, `AtualizarClienteDto`, `ListClientesQuery`.
- `types/pedido.ts`: `PedidoDto`, `CriarPedidoDto`, `AtualizarStatusPedidoDto`, `AtribuirEntregadorDto`, `ListPedidosQuery`, `StatusPedido`, `CanalPedido`, `FormaPagamento`, `TipoBotijao`.
- `types/estoque.ts`: `EstoqueDto`, `MovimentacaoDto`, `RegistrarMovimentacaoDto`, `TipoMovimentacao`.
- `types/entregador.ts`: `EntregadorDto`, `CriarEntregadorDto`, `AtualizarEntregadorDto`.
- `constants/enums.ts`: arrays `STATUS_PEDIDO`, `TIPO_BOTIJAO`, `CANAL_PEDIDO`, `FORMA_PAGAMENTO`, `TIPO_MOVIMENTACAO`, `PERFIL_USUARIO` no formato `{ value, label }`.
- `constants/routes.ts`: `ROUTES = { login: "/login", dashboard: "/", clientes: "/clientes", ... }`.

Validar: `tsc --noEmit` passa.

### Passo 4 — Utils
- `lib/utils/cn.ts`: `cn(...inputs) = twMerge(clsx(inputs))`.
- `lib/utils/format.ts`: `formatBRL`, `formatDataBR`, `formatDataHoraBR`, `formatTelefone`.
- `lib/utils/enums.ts`: `statusPedidoLabel(s)`, `statusPedidoBadge(s)`, `tipoBotijaoLabel(t)`, etc.

### Passo 5 — Token e cliente HTTP
- `lib/auth/token.ts` com `getToken/setToken/clearToken`.
- `lib/api/client.ts` com a instância axios + interceptors.
- `lib/api/unwrap.ts` com `ApiError` e helper.

Validar: chamada manual de teste (em qualquer page temporária) para `/api/auth/login` retorna ou estoura `ApiError`.

### Passo 6 — Módulos de API
- `lib/api/auth.api.ts`: `registrarDistribuidora`, `login`, `registrarUsuario`, `me`.
- `lib/api/clientes.api.ts`: list/getById/getByTelefone/criar/atualizar/desativar.
- `lib/api/pedidos.api.ts`: list/hoje/getById/criar/atualizarStatus/atribuirEntregador.
- `lib/api/estoque.api.ts`: estoqueAtual/registrarMovimentacao/listarMovimentacoes.
- `lib/api/entregadores.api.ts`: list/getById/criar/atualizar/desativar.

### Passo 7 — React Query setup
- `lib/query/queryClient.ts`: cria `QueryClient` com defaults.
- `lib/query/keys.ts`: factory tipada — `queryKeys.clientes.all`, `queryKeys.clientes.list(q)`, `queryKeys.clientes.detail(id)`, etc., para todos os domínios.
- `app/providers.tsx`: `"use client"` + `<QueryClientProvider><AuthProvider>{children}<Toaster /></AuthProvider></QueryClientProvider>`.
- `app/layout.tsx`: envolve com `<Providers>`.

Validar: devtools do React Query aparece no canto.

### Passo 8 — Auth Context
- `lib/auth/AuthContext.tsx`: provider + `useAuth()` conforme seção 6.2.
- Decodifica token com `jwt-decode<JwtPayload>()`.
- Inicializa `status: "loading"` → resolve no `useEffect` do mount.

### Passo 9 — Hooks React Query por domínio
- `lib/hooks/useClientes.ts`: `useClientes(q)`, `useCliente(id)`, `useClientePorTelefone(tel)`, `useCriarCliente`, `useAtualizarCliente`, `useDesativarCliente`.
- `lib/hooks/usePedidos.ts`: idem para pedidos + `useAtualizarStatusPedido`, `useAtribuirEntregador`, `usePedidosHoje`.
- `lib/hooks/useEstoque.ts`: `useEstoque`, `useMovimentacoes(q)`, `useRegistrarMovimentacao`.
- `lib/hooks/useEntregadores.ts`: idem padrão.

Cada mutation invalida as keys afetadas. Toda mutation que afeta estoque (mudar pedido para EmRota) também invalida `queryKeys.estoque.all`.

### Passo 10 — Componentes UI primitivos
- `Button` com variants (`primary`, `secondary`, `danger`, `ghost`) e sizes (`sm`, `md`).
- `Input`, `Textarea`, `Select`, `Label` — wrappers finos com classes Tailwind padrão e suporte a `error`.
- `Modal` baseado em `<dialog>` ou portal manual com overlay.
- `Table`, `THead`, `TBody`, `TR`, `TD` — só estilo, sem lógica.
- `Badge` com prop `tone: "gray" | "green" | "yellow" | "blue" | "red"`.
- `Card`, `EmptyState`, `Pagination`, `Skeleton`, `Spinner`.

Validar: storybook não, mas montar uma página de teste rápida pra ver tudo renderizando.

### Passo 11 — Layout autenticado
- `components/layout/Sidebar.tsx`: links para Dashboard, Clientes, Pedidos, Estoque, Entregadores. Item ativo destacado via `usePathname()`.
- `components/layout/Topbar.tsx`: nome do usuário + nome da distribuidora + botão de logout.
- `components/layout/AuthGuard.tsx`: redirect se não logado.
- `app/(app)/layout.tsx`: `"use client"`, monta `<AuthGuard><Sidebar /><main>{children}</main><Topbar/></AuthGuard>`.

### Passo 12 — Login
- `app/(auth)/login/page.tsx`: `"use client"`.
- Form com RHF + zod: `tenantSlug`, `email`, `senha`.
- `useAuth().login(dto)` → no sucesso, `router.push("/")`.
- Toast de erro em caso de credenciais inválidas (do `ApiError`).
- Link "Cadastrar distribuidora" → modal ou página `/registrar` (opcional na fase 1 — fazer modal mesmo, mais simples).

Validar end-to-end: registrar distribuidora pelo backend, fazer login pelo frontend, ver token no localStorage, redirecionar para `/`.

### Passo 13 — Dashboard
- Cards com:
  - Estoque P13/P20/P45 (cheia/vazia) → `useEstoque()`.
  - Total de pedidos do dia → `usePedidosHoje()` e contar.
  - Pedidos por status do dia → mini contadores.
- Tabela compacta com pedidos do dia (10 linhas).
- Loading: skeletons.
- Empty: `<EmptyState />` com link para criar pedido.

### Passo 14 — Clientes
- `app/(app)/clientes/page.tsx`:
  - Topo: título + busca por nome/telefone (input controlado, debounce 300ms manual com `useEffect` ou simples `onSubmit`) + botão "Novo cliente".
  - Tabela com colunas: Nome, Telefone, Bairro, Cidade, Ações (editar, desativar).
  - Paginação com `Pagination`.
- Modal de criar/editar com `ClienteForm` (RHF + zod).
- Confirmação de soft delete com `window.confirm` na fase 1 (KISS).

### Passo 15 — Pedidos
- `app/(app)/pedidos/page.tsx`:
  - Filtros: status (Select), período (datepickers nativos), clienteId (autocomplete simples — input com sugestão por telefone).
  - Tabela com: data, cliente, qtd, tipo, valor, status (Badge colorido), entregador, ações.
  - Botão "Novo pedido" → modal com `PedidoForm`:
    - Buscar cliente por telefone (campo "telefone" → ao desfocar, chama `useClientePorTelefone`; se não achar, link para criar).
    - Quantidade, tipo botijão, canal, valor, forma pagamento, observações.
  - Em cada linha, `<StatusActions>` mostra botão para próximo status válido (Recebido → Confirmar; Confirmado → atribuir entregador → EmRota; EmRota → Entregue + checkbox "pago").
  - Toast de sucesso/erro em cada mutation.

### Passo 16 — Estoque
- `app/(app)/estoque/page.tsx`:
  - 3 cards (P13, P20, P45) com cheia/vazia/reserva e timestamp da última atualização.
  - Botão "Registrar movimentação" → modal com `MovimentacaoForm` (tipo botijão, tipo movimentação, quantidade, observação).
  - Tabela de histórico paginada, com filtro por tipo e período.

### Passo 17 — Entregadores
- `app/(app)/entregadores/page.tsx`:
  - Tabela com: nome, telefone, CNH, ativo (toggle exibido como badge), ações.
  - Modal de criar/editar.
  - Soft delete via DELETE.

### Passo 18 — Toasts e tratamento de erros
- `app/providers.tsx` já tem `<Toaster richColors />`.
- Em todo `useMutation`, `onError: (e: ApiError) => toast.error(e.message)`.
- Em `useQuery` que falha, mostrar mensagem inline na própria seção (não toast — toast é só para ações).

### Passo 19 — Polimento
- Estados de loading em todas as listas (Skeleton).
- Empty states em todas as listas vazias.
- Responsividade básica: sidebar vira drawer no mobile (botão de menu na topbar).
- Acessibilidade mínima: labels associadas, foco visível, ESC fecha modal.
- Verificar que `tsc --noEmit` e `next lint` passam zerados.

### Passo 20 — Smoke test ponta a ponta
Rodar backend (`dotnet run`) + frontend (`npm run dev`) e percorrer o fluxo do `TUTORIAL_BACKEND.md` seção "Resumo do fluxo operacional diário":
1. Login.
2. Ver estoque (criar movimentação de entrada se vazio).
3. Criar cliente.
4. Criar pedido pra ele.
5. Atribuir entregador (criar um se necessário).
6. Mudar status: Confirmado → EmRota (validar baixa de estoque) → Entregue (validar dataEntrega preenchida).
7. Logout. Verificar que `/` redireciona para `/login`.

Sem bugs nesse fluxo = fase 1 fechada.

---

## 9. Variáveis de ambiente

| Var | Exemplo | Uso |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://localhost:7100` | Base do backend |

`.env.local` fica fora do git (já está no `.gitignore` do `create-next-app`). `.env.example` versionado.

---

## 10. O que NUNCA fazer no frontend

- Acessar `localStorage` fora de `lib/auth/token.ts`.
- Importar `axios` fora de `lib/api/client.ts`.
- Chamar API direto do componente sem passar por React Query (perde cache, retry, loading state).
- Trocar `enum` por número se o backend mudar — a fonte da verdade é o JSON serializado, e ele é string.
- Renderizar `<form action={...}>` server action — App Router server actions ficam para uma fase futura.
- Usar `useEffect` para fetch de dados (use `useQuery`).
- Hardcodar URLs do backend.
- Mexer no token dos query keys (`queryKeys.X.list({...})`) sem garantir que o objeto é estável (usar `JSON.stringify`-friendly: só primitivos).
- Adicionar lib nova sem atualizar este `PLAN.md` e justificar.

---

## 11. Roadmap pós-fase 1

| Fase | Escopo |
|---|---|
| **2** | Refresh token + httpOnly cookie + middleware Next para auth server-side |
| **3** | RBAC fino na UI (esconder ações por perfil), recuperação de senha |
| **4** | Página de WhatsApp (conversas inbox), tool calls do agente Claude |
| **5** | Relatórios + gráficos (recharts), exportação CSV/PDF |
| **6** | PWA / offline-first, testes E2E (Playwright), CI/CD, deploy Vercel |

---

## 12. Como pedir ajuda ao Claude (futuras sessões)

> "Lê `CLAUDE.md`, `TUTORIAL_BACKEND.md` e `PLAN.md` antes de qualquer coisa. Stack travada, decisões 🔒 são imutáveis na fase 1. Se for adicionar lib, pare e me pergunte."
