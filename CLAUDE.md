# CLAUDE.md — GasDistributor

Guia vivo da arquitetura do projeto. Toda nova sessão do Claude Code deve **ler este arquivo primeiro** antes de tocar em código.

---

## 1. O que é

SaaS de gestão de distribuidora de gás. Uma única instância do backend serve **várias distribuidoras** (multi-tenant). Cada distribuidora vê apenas seus próprios dados.

Frontend (Next.js 14) e integrações (WhatsApp via Evolution API + Claude API como agente) virão em fases posteriores.

---

## 2. Stack travada (não trocar sem decisão explícita do dono)

| Camada | Tech | Versão |
|---|---|---|
| Runtime | .NET | 10 |
| Web | ASP.NET Core Web API | 10 |
| Linguagem | C# | 13 |
| ORM | Entity Framework Core | 10 |
| Banco | PostgreSQL | 14+ (driver Npgsql) |
| Auth | JWT Bearer | — |
| Hash de senha | BCrypt.Net-Next | — |
| Validação | FluentValidation | — |
| Logs | Serilog (Console + arquivo rotativo diário) | — |
| Docs | Swashbuckle / Swagger | — |
| Frontend (futuro) | Next.js 14 + TypeScript | — |
| WhatsApp (futuro) | Evolution API | — |
| Agente IA (futuro) | Claude API com tool use | — |
| Hospedagem (futuro) | Railway ou Render | — |

---

## 3. Estrutura de pastas

```
gas-distributor/
├── .gitignore
├── .env.example              # template de variáveis de ambiente
├── README.md                 # como rodar localmente
├── CLAUDE.md                 # este arquivo
├── PLAN.md                   # plano de implementação (executável)
├── GasDistributor.sln
│
├── src/
│   ├── GasDistributor.Domain/        # POCOs, contratos, DTOs (sem deps web)
│   │   ├── Entities/                 # entidades persistidas
│   │   ├── Enums/
│   │   ├── DTOs/                     # contratos da API por feature + Common
│   │   └── Interfaces/               # IRepository por entidade
│   │
│   └── GasDistributor.API/           # web host, controllers, EF, infra
│       ├── Controllers/
│       ├── Data/
│       │   ├── AppDbContext.cs
│       │   └── Configurations/       # Fluent API por entidade
│       ├── Repositories/
│       ├── Services/                 # TokenService, PasswordHasher, TenantContext, EstoqueService
│       ├── Validators/               # FluentValidation por DTO de entrada
│       ├── Middleware/
│       ├── Migrations/               # gerada pelo `dotnet ef`
│       ├── Program.cs                # bootstrap (DI, pipeline)
│       ├── appsettings.json
│       └── appsettings.Development.json
│
└── tests/                            # placeholder (fase futura)
```

**Por que `Domain` separado da `API`**: o `Domain` é uma classlib pura (zero deps de web/EF) que outros projetos podem consumir no futuro (worker de background, integração WhatsApp). Análogo: separar `lib/` de `app/` num projeto C embarcado.

---

## 4. Decisões arquiteturais 🔒 (caras de mudar)

### 4.1 Multi-tenant: Pool model
- **Toda entidade de negócio tem `TenantId` (Guid, NOT NULL, indexado).**
- O `AppDbContext` aplica um **global query filter** que filtra automaticamente por `_tenantContext.TenantId`.
- O `ITenantContext` lê o `tenantId` do claim do JWT via `IHttpContextAccessor`.
- Em endpoints públicos (login, registrar distribuidora) usar `.IgnoreQueryFilters()` explicitamente.
- O `Tenant` (entidade `Distribuidora`) **não tem TenantId** — é a raiz.

**Regra de ouro**: ao adicionar uma nova entidade de negócio, ela DEVE ter `TenantId` + filtro global + auto-set no `SaveChanges` override. Sem exceção.

### 4.2 Datas em UTC
- Banco salva `timestamp with time zone` (UTC).
- API recebe e devolve UTC (ISO 8601 com sufixo `Z`).
- O frontend converte pra fuso de Brasília (`America/Sao_Paulo`).
- Configurar Npgsql com `EnableLegacyTimestampBehavior=false` (default no Npgsql moderno) — só aceita `DateTime` com `Kind=Utc`.
- Use `DateTime.UtcNow`, **nunca** `DateTime.Now`.

### 4.3 PK Guid
- Toda entidade tem `Id` do tipo `Guid`.
- Gerados em C# via `Guid.NewGuid()` (não no banco).
- Trade-off aceito: índices um pouco menos compactos que `bigserial`, em troca de IDs únicos entre ambientes e geração offline.

### 4.4 Soft delete
- **Apenas em `Cliente`**: flag `Ativo = false` em vez de `DELETE`.
- `Pedido`, `MovimentacaoEstoque` são imutáveis (audit trail). Use `Status = Cancelado` no Pedido.
- `Entregador` e `Usuario` também usam `Ativo` (flag). `Tenant` idem.

### 4.5 Enums armazenados como string
- `.HasConversion<string>()` em todas as propriedades de enum.
- **Por quê**: se a ordem dos valores do enum mudar, dados antigos não corrompem (em `int` corromperia silenciosamente).

### 4.6 Resposta padronizada `ApiResponse<T>`
Toda resposta da API usa este envelope:
```json
{ "success": true|false, "data": T|null, "message": "...", "errors": ["..."] }
```
Helpers `ApiResponse<T>.Ok(...)` e `ApiResponse<T>.Fail(...)`.

### 4.7 Repository pattern
- Controllers **nunca** acessam `AppDbContext` direto.
- Cada entidade de negócio tem `IXRepository` (interface no `Domain`) e `XRepository` (impl. na `API`).
- Lógica de negócio mais pesada (movimentação de estoque) vive em `Services/`.

### 4.8 DTOs separados de Entities
- `XDto` para saída.
- `CriarXDto`, `AtualizarXDto`, etc. para entrada.
- Mapeamento manual (sem AutoMapper na fase 1 — KISS).

---

## 5. Convenções de código

- **Idioma**: nomes de domínio em **português** (Cliente, Pedido, Entregador). Termos técnicos infra em **inglês** (Repository, Service, Controller, DbContext).
- **Namespace**: `GasDistributor.{Layer}.{Pasta}`.
- **`namespace` file-scoped**: `namespace GasDistributor.Domain.Entities;` (sem chaves).
- **Nullable reference types**: habilitado. Use `?` para opcionais. `string Nome { get; set; } = string.Empty;` para strings non-null.
- **Async**: todo método de I/O é `async Task<T>`, sufixo `Async`.
- **Logs**: `Serilog` com placeholders estruturados — `_logger.LogInformation("Pedido {PedidoId} criado para tenant {TenantId}", id, tenantId)`. Nunca interpole strings.

---

## 6. Como rodar localmente

```bash
# 1. Instalar Postgres (uma vez)
# Já feito.

# 2. Criar o banco e o user (uma vez)
psql -U postgres -c "CREATE USER gasapp WITH PASSWORD 'gasapp_dev_pwd';"
psql -U postgres -c "CREATE DATABASE gas_distributor_dev OWNER gasapp;"

# 3. Copiar .env.example pra .env e ajustar credenciais
cp .env.example .env

# 4. Aplicar migrations
cd src/GasDistributor.API
dotnet ef database update

# 5. Rodar
dotnet run
```

Swagger abre em `https://localhost:7xxx/swagger`.

---

## 7. Comandos comuns

```bash
# Restaurar pacotes
dotnet restore

# Compilar
dotnet build

# Adicionar pacote NuGet
dotnet add src/GasDistributor.API package <Nome>

# Criar migration
dotnet ef migrations add <Nome> -p src/GasDistributor.API

# Aplicar migration
dotnet ef database update -p src/GasDistributor.API

# Reverter última migration (sem aplicar no banco)
dotnet ef migrations remove -p src/GasDistributor.API

# Rodar
dotnet run --project src/GasDistributor.API
```

---

## 8. Variáveis de ambiente (ver `.env.example`)

| Var | Exemplo | Uso |
|---|---|---|
| `DATABASE_URL` | `Host=localhost;Database=gas_distributor_dev;Username=gasapp;Password=...` | Connection string completa |
| `JWT_SECRET` | `<256-bit random base64>` | Chave de assinatura HS256 |
| `JWT_ISSUER` | `gas-distributor-api` | iss claim |
| `JWT_AUDIENCE` | `gas-distributor-clients` | aud claim |
| `JWT_EXPIRATION_MINUTES` | `480` | 8h |
| `CORS_ORIGINS` | `http://localhost:3000` | Lista CSV de origens permitidas |
| `ASPNETCORE_ENVIRONMENT` | `Development` | Ambiente |

**Nunca commitar `.env`**. Apenas `.env.example`.

---

## 9. Modelo de autenticação

- POST `/api/auth/registrar-distribuidora` — público — cria `Tenant` + primeiro `Usuario` (Admin)
- POST `/api/auth/login` — público — `{tenantSlug, email, senha}` → JWT
- POST `/api/auth/registro` — `[Authorize(Roles=Admin)]` — Admin cria usuário no próprio tenant
- GET `/api/auth/me` — `[Authorize]`

JWT carrega claims: `sub` (userId), `email`, `tenantId`, `tenantSlug`, `role` (perfil), `name`.

`TenantContext` (scoped) lê `tenantId` claim no início de cada request e popula o filtro global do EF.

---

## 10. Roadmap

| Fase | Escopo |
|---|---|
| **1** ✅ | CRUD de domínio, auth, multi-tenant, Swagger, migrations |
| **2** | Refresh token, audit log, RBAC fino, recuperação de senha |
| **3** | WhatsApp (Evolution API webhooks) + Claude API agente (tool use) |
| **4** | Background jobs (Hangfire/Coravel) — relatório diário, lembretes, cobrança |
| **5** | Relatórios + analytics + exportação CSV/PDF |
| **6** | Hardening produção: HTTPS, rate limit, health checks, OpenTelemetry, deploy Railway/Render |

---

## 11. Pra dev C migrando pra web — cola rápida

| Conceito C# / web | Equivalente C / embarcado |
|---|---|
| `class` (POCO) | `struct` |
| `Entity` | `struct` persistida em flash/EEPROM |
| `DTO` | struct de protocolo serial / wire format |
| `Migration` | versionamento de layout em flash |
| `DbContext` | handle pra storage, com unit-of-work tipo `flash_buffer` |
| `Repository` | HAL (camada de abstração) |
| `Dependency Injection` | registry global de drivers, mas tipado e testável |
| `async/await` | tipo cooperative multitasking RTOS — yield ao scheduler |
| `Middleware pipeline` | cadeia de filtros (igual ao seu protocolo serial: framing → CRC → parser → handler) |
| `LINQ` | DSL de query embarcada na linguagem |
| `Controller` | dispatch table de comandos (op-code → handler) |
| `JWT` | struct assinada com HMAC enviada em todo request |
| `Global query filter (EF)` | `WHERE tenant_id = X` injetado automaticamente em toda query |
| `[Authorize]` | gate em todo handler que verifica autenticação antes |

---

## 12. O que NUNCA fazer neste projeto

- Acessar `AppDbContext` direto de Controller. Sempre via Repository/Service.
- Retornar entidade do EF direto pelo Controller. Sempre mapear pra DTO.
- Esquecer `TenantId` ao criar nova entidade de negócio.
- Usar `DateTime.Now`. Sempre `DateTime.UtcNow`.
- Hardcodar connection string ou JWT secret. Sempre via `.env` / `appsettings`.
- Usar `[ApiController]` sem `[Authorize]` — exceto endpoints explicitamente públicos (login, registro distribuidora, swagger).
- Logar dados sensíveis (senha, hash, JWT inteiro).
- Skipar migrations editando o banco à mão.
- Trocar versão de pacote sem atualizar referências cruzadas e rodar `dotnet build`.

---

## 13. Como pedir ajuda ao Claude

Quando abrir uma sessão nova, sempre cite este arquivo:
> "Lê o `CLAUDE.md` e o `PLAN.md` antes de fazer qualquer coisa. Stack travada, decisões 🔒 são imutáveis nesta fase."
