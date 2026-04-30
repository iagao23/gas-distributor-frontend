# Tutorial Completo — GasDistributor Backend

> Tutorial para iniciantes. Leia do início ao fim na primeira vez.

---

## Sumário

1. [O que é esse sistema?](#1-o-que-é-esse-sistema)
2. [Como o sistema está organizado](#2-como-o-sistema-está-organizado)
3. [Conceitos importantes antes de começar](#3-conceitos-importantes-antes-de-começar)
4. [Rodando localmente (passo a passo)](#4-rodando-localmente-passo-a-passo)
5. [Usando o Swagger para testar](#5-usando-o-swagger-para-testar)
6. [Tutorial completo de uso — fluxo do dia a dia](#6-tutorial-completo-de-uso--fluxo-do-dia-a-dia)
   - [6.1 Registrar sua distribuidora](#61-registrar-sua-distribuidora)
   - [6.2 Fazer login](#62-fazer-login)
   - [6.3 Gerenciar Clientes](#63-gerenciar-clientes)
   - [6.4 Gerenciar Entregadores](#64-gerenciar-entregadores)
   - [6.5 Controlar o Estoque](#65-controlar-o-estoque)
   - [6.6 Criar e gerenciar Pedidos](#66-criar-e-gerenciar-pedidos)
   - [6.7 Criar usuários adicionais](#67-criar-usuários-adicionais)
7. [Referência completa de todos os endpoints](#7-referência-completa-de-todos-os-endpoints)
8. [Como hospedar na nuvem (Railway)](#8-como-hospedar-na-nuvem-railway)
9. [Como conectar o frontend ao backend](#9-como-conectar-o-frontend-ao-backend)
10. [Perguntas frequentes e problemas comuns](#10-perguntas-frequentes-e-problemas-comuns)

---

## 1. O que é esse sistema?

O **GasDistributor** é um sistema de gestão para distribuidoras de gás. Ele funciona como o "cérebro" da operação:

- Cadastra e controla **clientes**
- Controla o **estoque** de botijões (cheios, vazios, reserva)
- Registra e acompanha **pedidos** do recebimento até a entrega
- Gerencia **entregadores**
- Controla **quem pode acessar** o sistema (login com senha)
- Suporta **várias distribuidoras** no mesmo sistema (multi-tenant) — cada uma vê só seus dados

### O que esse sistema NÃO é (ainda)

Por enquanto só existe o **backend** — a parte que processa as regras e salva os dados. Não tem tela ainda. A comunicação é via **API REST** (explicado abaixo). O frontend (tela) vem em fases futuras.

---

## 2. Como o sistema está organizado

### Estrutura de pastas

```
gas-distributor/
│
├── CLAUDE.md           ← Guia técnico da arquitetura (para o Claude/desenvolvedor)
├── PLAN.md             ← Plano de implementação executado
├── TUTORIAL.md         ← Este arquivo
├── README.md           ← Instruções rápidas de setup
├── .env                ← Suas configurações SECRETAS (senha do banco, chave JWT)
├── .env.example        ← Modelo do .env (sem dados reais)
├── .gitignore          ← O que NÃO deve ir para o Git (o .env por exemplo)
├── GasDistributor.sln  ← Arquivo da solução .NET (agrupa os projetos)
│
└── src/
    ├── GasDistributor.Domain/     ← "As regras do jogo" (sem código de servidor)
    │   ├── Entities/              ← As estruturas de dados (Cliente, Pedido, etc.)
    │   ├── Enums/                 ← Listas fixas de opções (StatusPedido, TipoBotijao...)
    │   ├── DTOs/                  ← O que a API recebe e devolve (formato JSON)
    │   └── Interfaces/            ← "Contratos" que definem o que cada repositório faz
    │
    └── GasDistributor.API/        ← O servidor web propriamente dito
        ├── Controllers/           ← Recebem as requisições HTTP e respondem
        ├── Data/                  ← Conexão com o banco de dados
        │   ├── AppDbContext.cs    ← "Gerente" do banco de dados
        │   └── Configurations/   ← Como cada tabela é criada no banco
        ├── Repositories/         ← Fazem as queries no banco (SELECT, INSERT...)
        ├── Services/             ← Lógica de negócio complexa (estoque, token JWT...)
        ├── Validators/           ← Validam os dados recebidos (campo obrigatório, etc.)
        ├── Middleware/           ← Intercepta erros e formata a resposta
        ├── Migrations/           ← Histórico de criação do banco (gerado automaticamente)
        ├── Program.cs            ← Ponto de entrada: configura e inicia o servidor
        ├── appsettings.json      ← Configurações gerais da aplicação
        └── appsettings.Development.json ← Configurações específicas para desenvolvimento
```

### Como os componentes se comunicam

```
Browser/App/Swagger
        ↓ requisição HTTP (JSON)
   Controller         ← Recebe e valida a requisição
        ↓
   Repository/Service ← Executa a lógica e acessa o banco
        ↓
   PostgreSQL         ← Salva/lê os dados
        ↓
   Controller         ← Monta a resposta
        ↓ resposta HTTP (JSON)
Browser/App/Swagger
```

---

## 3. Conceitos importantes antes de começar

### O que é uma API REST?

É uma forma de comunicação entre sistemas. Em vez de clicar em botões numa tela, você envia **requisições HTTP** com dados em formato **JSON** e recebe respostas também em JSON.

Exemplo de requisição (criar cliente):
```
POST https://localhost:7100/api/clientes
Content-Type: application/json

{
  "nome": "Maria Silva",
  "telefone": "11999990000",
  "endereco": "Rua das Flores, 100",
  "bairro": "Centro",
  "cidade": "São Paulo"
}
```

Exemplo de resposta:
```json
{
  "success": true,
  "data": {
    "id": "abc123...",
    "nome": "Maria Silva",
    "telefone": "11999990000",
    ...
  },
  "message": "Cliente criado.",
  "errors": null
}
```

### O que é JWT (token)?

É um "crachá digital". Após fazer login, o servidor te dá um token (uma string longa). A partir daí, você inclui esse token em toda requisição para provar que está autenticado.

O token dura **8 horas** (configurado em `JWT_EXPIRATION_MINUTES=480`).

### O que é multi-tenant?

Significa que o mesmo sistema serve várias distribuidoras. Cada distribuidora tem um **slug** (identificador único, ex: `distribuidora-belem`). Quando você faz login, recebe um token que "prende" você aos dados da sua distribuidora. Você nunca vê os dados de outra distribuidora.

### Resposta padrão da API

Toda resposta segue este formato:

```json
{
  "success": true,     ← true = deu certo, false = deu errado
  "data": { ... },    ← os dados retornados (ou null se erro)
  "message": "...",   ← mensagem descritiva
  "errors": ["..."]   ← lista de erros (ou null se sucesso)
}
```

### Perfis de usuário

| Perfil | Acesso |
|--------|--------|
| `Admin` | Tudo — incluindo criar usuários |
| `Operador` | Clientes, Pedidos, Estoque, Entregadores |
| `Entregador` | Apenas visualização limitada |

---

## 4. Rodando localmente (passo a passo)

### Pré-requisitos instalados

- .NET SDK 10 (verificar: `dotnet --version` no terminal)
- PostgreSQL 18 instalado (já está no seu caso)

### Passo 1 — Abrir o terminal

No Windows, pressione `Win + R`, digite `cmd` ou `powershell` e pressione Enter.

### Passo 2 — Entrar na pasta do projeto

```powershell
cd C:\Users\iagao\gas-distributor
```

### Passo 3 — Verificar o arquivo .env

O arquivo `.env` contém as configurações do banco e do JWT. Ele já foi criado na pasta raiz. Verifique se está assim:

```
DATABASE_URL=Host=localhost;Port=5432;Database=gas_distributor_dev;Username=gasapp;Password=gasapp_dev_pwd
JWT_SECRET=s1gYtMSOYMyIjdNJZTNxT3Xz8bUc2UcNup71WepjoEI/gP/vk48/Z17BUgHnwQrl
JWT_ISSUER=gas-distributor-api
JWT_AUDIENCE=gas-distributor-clients
JWT_EXPIRATION_MINUTES=480
CORS_ORIGINS=http://localhost:3000
ASPNETCORE_ENVIRONMENT=Development
```

> ⚠️ **NUNCA compartilhe o `.env` com ninguém.** Ele contém segredos.

### Passo 4 — Rodar o servidor

```powershell
dotnet run --project src/GasDistributor.API
```

Você verá no terminal algo como:

```
[INF] Now listening on: https://localhost:7100
[INF] Now listening on: http://localhost:5100
[INF] Application started. Press Ctrl+C to shut down.
```

### Passo 5 — Abrir o Swagger

Abra o navegador e acesse:

```
https://localhost:7100/swagger
```

> Se o navegador reclamar de certificado, clique em "Avançado" → "Continuar assim mesmo". É normal em desenvolvimento local.

### Parar o servidor

Pressione `Ctrl + C` no terminal onde o servidor está rodando.

---

## 5. Usando o Swagger para testar

O Swagger é uma interface gráfica que lista todos os endpoints da API e permite testá-los sem precisar de código.

### Como autenticar no Swagger

1. Primeiro, registre sua distribuidora ou faça login (veja seção 6.1 ou 6.2)
2. Copie o valor do campo `token` da resposta
3. No topo do Swagger, clique no botão **Authorize** (cadeado 🔒)
4. Cole o token no campo e clique em **Authorize**
5. A partir daí, todos os endpoints autenticados funcionarão

### Como usar um endpoint no Swagger

1. Clique no endpoint que quer testar (ex: `POST /api/clientes`)
2. Clique em **Try it out**
3. Preencha o corpo da requisição (o JSON)
4. Clique em **Execute**
5. Veja a resposta na seção **Responses**

---

## 6. Tutorial completo de uso — fluxo do dia a dia

### 6.1 Registrar sua distribuidora

Este é o **primeiro passo** — só precisa ser feito uma vez.

**Endpoint:** `POST /api/auth/registrar-distribuidora`

**Corpo da requisição:**
```json
{
  "nomeDistribuidora": "Distribuidora Belem Gás",
  "slug": "belem-gas",
  "nomeAdmin": "João Silva",
  "emailAdmin": "joao@belemgas.com",
  "senhaAdmin": "minhasenha123"
}
```

**Campos:**
- `nomeDistribuidora` — Nome da sua empresa
- `slug` — Identificador único, só letras minúsculas, números e hífens. Ex: `belem-gas`, `gas-norte`, `distribuidora-abc`
- `nomeAdmin` — Seu nome
- `emailAdmin` — Seu e-mail de acesso
- `senhaAdmin` — Sua senha (mínimo 8 caracteres)

**Resposta de sucesso:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "expiraEm": "2026-04-29T06:00:00Z",
    "usuario": {
      "id": "...",
      "nome": "João Silva",
      "email": "joao@belemgas.com",
      "perfil": 0,
      "tenantId": "...",
      "tenantNome": "Distribuidora Belem Gás",
      "tenantSlug": "belem-gas"
    }
  },
  "message": "Distribuidora cadastrada com sucesso."
}
```

> O token retornado já pode ser usado imediatamente. **Guarde-o.**

---

### 6.2 Fazer login

Toda vez que precisar de um novo token (o anterior expirou após 8h).

**Endpoint:** `POST /api/auth/login`

**Corpo:**
```json
{
  "tenantSlug": "belem-gas",
  "email": "joao@belemgas.com",
  "senha": "minhasenha123"
}
```

**Resposta:** igual ao registro — retorna um `token` novo.

---

### 6.3 Gerenciar Clientes

> Requer token de autenticação.

#### Criar cliente

**Endpoint:** `POST /api/clientes`

```json
{
  "nome": "Maria Silva",
  "telefone": "11999990000",
  "endereco": "Rua das Flores, 100",
  "complemento": "Apto 12",
  "bairro": "Centro",
  "cidade": "Belém",
  "latitude": -1.4558,
  "longitude": -48.4902,
  "observacoes": "Prefere entrega pela manhã"
}
```

Campos obrigatórios: `nome`, `telefone`, `endereco`, `bairro`, `cidade`.
Campos opcionais: `complemento`, `latitude`, `longitude`, `observacoes`.

#### Listar clientes (com paginação e filtro)

**Endpoint:** `GET /api/clientes`

Parâmetros na URL (query string):
- `nome` — filtra por nome (busca parcial, não diferencia maiúsculas)
- `telefone` — filtra por telefone
- `page` — número da página (padrão: 1)
- `pageSize` — quantos por página (padrão: 20, máximo: 100)

Exemplo: `GET /api/clientes?nome=maria&page=1&pageSize=10`

**Resposta:**
```json
{
  "success": true,
  "data": {
    "items": [ { "id": "...", "nome": "Maria Silva", ... } ],
    "page": 1,
    "pageSize": 10,
    "totalCount": 1,
    "totalPages": 1
  }
}
```

#### Buscar cliente por ID

**Endpoint:** `GET /api/clientes/{id}`

Substitua `{id}` pelo UUID do cliente. Ex: `GET /api/clientes/abc123...`

#### Buscar cliente por telefone

**Endpoint:** `GET /api/clientes/telefone/{telefone}`

Ex: `GET /api/clientes/telefone/11999990000`

Útil para identificar clientes quando eles ligam ou mandam mensagem.

#### Atualizar cliente

**Endpoint:** `PUT /api/clientes/{id}`

Mesmo formato do criar, mas todos os campos são obrigatórios no PUT.

#### Desativar cliente (soft delete)

**Endpoint:** `DELETE /api/clientes/{id}`

O cliente **não é apagado** do banco — só fica marcado como inativo (`ativo: false`). Isso preserva o histórico de pedidos.

---

### 6.4 Gerenciar Entregadores

> Requer token com perfil `Admin` ou `Operador`.

#### Criar entregador

**Endpoint:** `POST /api/entregadores`

```json
{
  "nome": "Carlos Santos",
  "telefone": "11988880000",
  "cnh": "12345678901"
}
```

#### Listar entregadores

**Endpoint:** `GET /api/entregadores`

Parâmetro: `somenteAtivos=true` (padrão) ou `somenteAtivos=false` para ver todos.

#### Atualizar entregador

**Endpoint:** `PUT /api/entregadores/{id}`

```json
{
  "nome": "Carlos Santos",
  "telefone": "11988880001",
  "cnh": "12345678901",
  "ativo": true
}
```

Para **desativar** um entregador, passe `"ativo": false`.

#### Desativar entregador

**Endpoint:** `DELETE /api/entregadores/{id}`

---

### 6.5 Controlar o Estoque

O estoque registra quantos botijões você tem de cada tipo: **cheios**, **vazios** e **reserva**.

Tipos de botijão: `P13`, `P20`, `P45`

#### Ver estoque atual

**Endpoint:** `GET /api/estoque`

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "tipoBotijao": 0,
      "quantidadeCheia": 48,
      "quantidadeVazia": 12,
      "quantidadeReserva": 0,
      "ultimaAtualizacao": "2026-04-28T22:00:00Z"
    }
  ]
}
```

> `tipoBotijao`: 0 = P13, 1 = P20, 2 = P45

#### Registrar movimentação manual

**Endpoint:** `POST /api/estoque/movimentacao`

Tipos de movimentação:
- `EntradaCheia` (0) — chegou botijão cheio do fornecedor
- `SaidaCheia` (1) — saiu botijão cheio (entrega)
- `RetornoVazia` (2) — voltou botijão vazio do cliente
- `SaidaVazia` (3) — mandou botijão vazio para o fornecedor

**Exemplo — entrada de 50 botijões P13 do fornecedor:**
```json
{
  "tipoBotijao": 0,
  "tipo": 0,
  "quantidade": 50
}
```

**Exemplo — retorno de 10 vazios:**
```json
{
  "tipoBotijao": 0,
  "tipo": 2,
  "quantidade": 10,
  "observacao": "Retorno da rota da manhã"
}
```

> ⚠️ Quando um pedido vai para status `EmRota`, a saída de cheios é registrada **automaticamente**. Não precisa registrar manualmente nesses casos.

#### Ver histórico de movimentações

**Endpoint:** `GET /api/estoque/movimentacoes`

Parâmetros:
- `tipo` — filtra por tipo de movimentação (0, 1, 2 ou 3)
- `dataInicio` — data inicial no formato ISO: `2026-04-01T00:00:00Z`
- `dataFim` — data final
- `page` e `pageSize` — paginação

---

### 6.6 Criar e gerenciar Pedidos

Este é o coração do sistema. O pedido passa por vários **status**:

```
Recebido → Confirmado → EmRota → Entregue
                    ↘ Cancelado
```

Canais de pedido: `WhatsApp` (0), `Web` (1), `Telefone` (2)

Formas de pagamento: `Dinheiro` (0), `Pix` (1), `Cartao` (2)

#### Criar pedido

**Endpoint:** `POST /api/pedidos`

```json
{
  "clienteId": "UUID-do-cliente",
  "dataEntregaPrevista": "2026-04-29T14:00:00Z",
  "canal": 2,
  "quantidadeBotijoes": 2,
  "tipoBotijao": 0,
  "valorTotal": 240.00,
  "formaPagamento": 1,
  "observacoes": "Entregar no fundo da casa"
}
```

> O `clienteId` é o UUID retornado quando você criou ou listou o cliente.

#### Listar pedidos (com filtros)

**Endpoint:** `GET /api/pedidos`

Parâmetros:
- `status` — filtra por status (0=Recebido, 1=Confirmado, 2=EmRota, 3=Entregue, 4=Cancelado)
- `dataInicio` / `dataFim` — intervalo de datas
- `clienteId` — pedidos de um cliente específico
- `canal` — canal do pedido
- `page` / `pageSize`

Exemplo: `GET /api/pedidos?status=0&page=1` (todos os pedidos recebidos)

#### Pedidos de hoje

**Endpoint:** `GET /api/pedidos/hoje`

Retorna todos os pedidos criados hoje. Útil para a operação diária.

#### Atribuir entregador a um pedido

**Endpoint:** `PATCH /api/pedidos/{id}/entregador`

```json
{
  "entregadorId": "UUID-do-entregador"
}
```

#### Atualizar status do pedido

**Endpoint:** `PATCH /api/pedidos/{id}/status`

```json
{
  "status": 2,
  "pago": true
}
```

- `status`: 0=Recebido, 1=Confirmado, 2=EmRota, 3=Entregue, 4=Cancelado
- `pago`: opcional — marca se o pagamento foi recebido

> **Atenção:** Quando o status muda para `EmRota` (2), o sistema **automaticamente baixa do estoque** a quantidade de botijões cheios do pedido. Você não precisa fazer isso manualmente.

> Quando muda para `Entregue` (3), a data de entrega realizada é preenchida automaticamente.

#### Fluxo completo de um pedido (exemplo prático)

```
1. Cliente liga pedindo 2 botijões P13
   → POST /api/pedidos  (status fica Recebido automaticamente)

2. Você confirma o pedido
   → PATCH /api/pedidos/{id}/status  { "status": 1 }  (Confirmado)

3. Você atribui o entregador
   → PATCH /api/pedidos/{id}/entregador  { "entregadorId": "..." }

4. Entregador saiu para entregar
   → PATCH /api/pedidos/{id}/status  { "status": 2 }  (EmRota)
   ← Sistema baixa 2 botijões cheios do estoque automaticamente

5. Entregou e recebeu o dinheiro
   → PATCH /api/pedidos/{id}/status  { "status": 3, "pago": true }  (Entregue)
   ← Sistema preenche DataEntregaRealizada automaticamente
```

---

### 6.7 Criar usuários adicionais

> Só o **Admin** pode criar novos usuários.

**Endpoint:** `POST /api/auth/registro`

```json
{
  "nome": "Ana Operadora",
  "email": "ana@belemgas.com",
  "senha": "senha12345",
  "perfil": 1
}
```

Perfis: `0` = Admin, `1` = Operador, `2` = Entregador

#### Ver seu próprio perfil

**Endpoint:** `GET /api/auth/me`

Retorna os dados do usuário autenticado no token atual.

---

## 7. Referência completa de todos os endpoints

### Auth (Autenticação)

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| POST | `/api/auth/registrar-distribuidora` | Público | Cria tenant + admin |
| POST | `/api/auth/login` | Público | Retorna JWT |
| POST | `/api/auth/registro` | Admin | Cria usuário no tenant |
| GET | `/api/auth/me` | Autenticado | Dados do usuário atual |

### Clientes

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | `/api/clientes` | Autenticado | Lista paginada com filtros |
| GET | `/api/clientes/{id}` | Autenticado | Busca por ID |
| GET | `/api/clientes/telefone/{tel}` | Autenticado | Busca por telefone |
| POST | `/api/clientes` | Autenticado | Criar cliente |
| PUT | `/api/clientes/{id}` | Autenticado | Atualizar cliente |
| DELETE | `/api/clientes/{id}` | Autenticado | Desativar (soft delete) |

### Pedidos

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | `/api/pedidos` | Autenticado | Lista paginada com filtros |
| GET | `/api/pedidos/hoje` | Autenticado | Pedidos do dia |
| GET | `/api/pedidos/{id}` | Autenticado | Busca por ID |
| POST | `/api/pedidos` | Autenticado | Criar pedido |
| PATCH | `/api/pedidos/{id}/status` | Autenticado | Atualizar status |
| PATCH | `/api/pedidos/{id}/entregador` | Autenticado | Atribuir entregador |

### Entregadores

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | `/api/entregadores` | Admin/Operador | Lista entregadores |
| GET | `/api/entregadores/{id}` | Admin/Operador | Busca por ID |
| POST | `/api/entregadores` | Admin/Operador | Criar entregador |
| PUT | `/api/entregadores/{id}` | Admin/Operador | Atualizar |
| DELETE | `/api/entregadores/{id}` | Admin/Operador | Desativar |

### Estoque

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | `/api/estoque` | Autenticado | Ver estoque atual |
| POST | `/api/estoque/movimentacao` | Autenticado | Registrar entrada/saída |
| GET | `/api/estoque/movimentacoes` | Autenticado | Histórico paginado |

---

## 8. Como hospedar na nuvem (Railway)

O Railway é uma plataforma de hospedagem que roda o seu backend e o banco de dados automaticamente. É gratuito para começar.

### Passo 1 — Criar conta

Acesse [railway.app](https://railway.app) e crie uma conta gratuita (pode usar o GitHub).

### Passo 2 — Subir o código para o GitHub

O Railway precisa do código no GitHub para fazer o deploy.

No terminal, dentro da pasta `gas-distributor`:

```bash
# Inicializar o repositório Git (só na primeira vez)
git init
git add .
git commit -m "Initial commit"

# Criar repositório no GitHub (substitua SEU_USUARIO e NOME_DO_REPO)
# Crie o repositório em github.com primeiro, depois:
git remote add origin https://github.com/SEU_USUARIO/gas-distributor.git
git branch -M main
git push -u origin main
```

> ⚠️ O `.gitignore` já está configurado para **não enviar** o `.env` com suas senhas. Isso é importante — nunca suba o `.env` para o GitHub.

### Passo 3 — Criar projeto no Railway

1. No Railway, clique em **New Project**
2. Selecione **Deploy from GitHub repo**
3. Autorize o Railway a acessar seu GitHub
4. Selecione o repositório `gas-distributor`

### Passo 4 — Adicionar o banco PostgreSQL

1. No projeto do Railway, clique em **+ New**
2. Selecione **Database → PostgreSQL**
3. Aguarde o banco ser criado
4. Clique no banco → aba **Connect**
5. Copie a **Connection URL** (algo como `postgresql://user:pass@host:port/dbname`)

### Passo 5 — Configurar as variáveis de ambiente no Railway

No seu serviço da API (não no banco), vá em **Variables** e adicione:

| Variável | Valor |
|----------|-------|
| `DATABASE_URL` | A Connection URL do Postgres copiada no passo 4 |
| `JWT_SECRET` | Uma string aleatória longa (gere uma nova, diferente do dev) |
| `JWT_ISSUER` | `gas-distributor-api` |
| `JWT_AUDIENCE` | `gas-distributor-clients` |
| `JWT_EXPIRATION_MINUTES` | `480` |
| `CORS_ORIGINS` | URL do seu frontend (ex: `https://meuapp.vercel.app`) |
| `ASPNETCORE_ENVIRONMENT` | `Production` |

> **Como gerar um JWT_SECRET seguro:**
> ```powershell
> # No PowerShell:
> [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }))
> ```

### Passo 6 — Configurar o Dockerfile (necessário para .NET no Railway)

Crie um arquivo `Dockerfile` na raiz do projeto:

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["src/GasDistributor.API/GasDistributor.API.csproj", "src/GasDistributor.API/"]
COPY ["src/GasDistributor.Domain/GasDistributor.Domain.csproj", "src/GasDistributor.Domain/"]
RUN dotnet restore "src/GasDistributor.API/GasDistributor.API.csproj"
COPY . .
RUN dotnet publish "src/GasDistributor.API/GasDistributor.API.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GasDistributor.API.dll"]
```

Também crie um `railway.toml` na raiz:

```toml
[build]
builder = "dockerfile"

[deploy]
startCommand = "dotnet GasDistributor.API.dll"
healthcheckPath = "/health"
restartPolicyType = "on_failure"
```

### Passo 7 — Aplicar migrations em produção

Após o primeiro deploy, abra o **Railway Shell** do seu serviço e rode:

```bash
dotnet ef database update --project src/GasDistributor.API --startup-project src/GasDistributor.API
```

Ou adicione ao `Program.cs` (mais prático) a aplicação automática de migrations na inicialização — pode ser feito em fase futura.

### Passo 8 — Acessar a API em produção

O Railway vai gerar uma URL pública para seu serviço, algo como:
```
https://gas-distributor-production.up.railway.app
```

Você pode testar via Postman ou curl:
```bash
curl https://gas-distributor-production.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"tenantSlug":"belem-gas","email":"joao@belemgas.com","senha":"minhasenha123"}'
```

---

## 9. Como conectar o frontend ao backend

Quando você tiver um frontend (Next.js, React, Vue, etc.), a conexão é feita assim:

### Configuração básica (JavaScript/TypeScript)

```javascript
const API_BASE = "https://gas-distributor-production.up.railway.app"; // ou localhost:7100 em dev

// Função de login
async function login(tenantSlug, email, senha) {
  const resposta = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tenantSlug, email, senha })
  });
  const dados = await resposta.json();
  if (dados.success) {
    localStorage.setItem("token", dados.data.token); // guarda o token
  }
  return dados;
}

// Função genérica para chamadas autenticadas
async function chamarAPI(rota, metodo = "GET", corpo = null) {
  const token = localStorage.getItem("token");
  const opcoes = {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}` // envia o token
    }
  };
  if (corpo) opcoes.body = JSON.stringify(corpo);

  const resposta = await fetch(`${API_BASE}${rota}`, opcoes);
  return await resposta.json();
}

// Exemplos de uso
const clientes = await chamarAPI("/api/clientes");
const pedidosHoje = await chamarAPI("/api/pedidos/hoje");
await chamarAPI("/api/pedidos", "POST", {
  clienteId: "...",
  canal: 2,
  quantidadeBotijoes: 2,
  tipoBotijao: 0,
  valorTotal: 120,
  formaPagamento: 1
});
```

### CORS (Cross-Origin Resource Sharing)

Se o frontend e o backend estão em domínios diferentes, o backend precisa permitir as requisições. Isso já está configurado na variável `CORS_ORIGINS`. Em dev, está como `http://localhost:3000`. Em produção, mude para a URL do seu frontend.

---

## 10. Perguntas frequentes e problemas comuns

### "Token expirado" — o que fazer?

O token dura 8 horas. Após isso, faça login novamente para obter um novo token. No Swagger, clique em **Authorize** e cole o novo token.

### "Credenciais inválidas" no login

Verifique:
1. O `tenantSlug` está correto? (não pode ter espaços nem maiúsculas)
2. O e-mail e senha estão certos?
3. O usuário está ativo?

### "Estoque insuficiente" ao mudar pedido para EmRota

O sistema não deixa sair mais botijões do que tem no estoque. Primeiro registre uma entrada:
```
POST /api/estoque/movimentacao
{ "tipoBotijao": 0, "tipo": 0, "quantidade": 50 }
```

### O servidor não inicia

Verifique se:
1. O arquivo `.env` existe na raiz do projeto
2. O banco de dados está rodando (PostgreSQL)
3. A `DATABASE_URL` no `.env` está correta
4. A `JWT_SECRET` tem ao menos 32 caracteres

### Como ver os logs

Os logs aparecem no terminal onde o servidor está rodando e também em arquivos na pasta `logs/` que fica dentro de `src/GasDistributor.API/logs/`. Os arquivos são nomeados por data: `gas-20260428.log`.

### Como resetar o banco (atenção: apaga tudo!)

```bash
dotnet ef database drop --project src/GasDistributor.API --startup-project src/GasDistributor.API
dotnet ef database update --project src/GasDistributor.API --startup-project src/GasDistributor.API
```

### Como criar uma nova migration (quando mudar o código)

Se você adicionar um novo campo ou entidade:

```bash
dotnet ef migrations add NomeDaAlteracao --project src/GasDistributor.API --startup-project src/GasDistributor.API
dotnet ef database update --project src/GasDistributor.API --startup-project src/GasDistributor.API
```

### O que os números dos enums significam?

No JSON, os enums aparecem como números. Aqui está a referência:

**StatusPedido:** 0=Recebido, 1=Confirmado, 2=EmRota, 3=Entregue, 4=Cancelado

**CanalPedido:** 0=WhatsApp, 1=Web, 2=Telefone

**TipoBotijao:** 0=P13, 1=P20, 2=P45

**FormaPagamento:** 0=Dinheiro, 1=Pix, 2=Cartao

**TipoMovimentacao:** 0=EntradaCheia, 1=SaidaCheia, 2=RetornoVazia, 3=SaidaVazia

**PerfilUsuario:** 0=Admin, 1=Operador, 2=Entregador

---

## Resumo do fluxo operacional diário

```
MANHÃ:
1. Faça login → guarde o token
2. Veja estoque atual: GET /api/estoque
3. Veja pedidos do dia: GET /api/pedidos/hoje

DURANTE O DIA (quando chega pedido):
1. Identifique o cliente: GET /api/clientes/telefone/{tel}
   → Se não existir, crie: POST /api/clientes
2. Crie o pedido: POST /api/pedidos
3. Atribua entregador: PATCH /api/pedidos/{id}/entregador
4. Quando saiu para entrega: PATCH /api/pedidos/{id}/status { "status": 2 }
5. Quando entregou: PATCH /api/pedidos/{id}/status { "status": 3, "pago": true }

NO FIM DO DIA:
1. Confirme o estoque: GET /api/estoque
2. Se voltaram botijões vazios: POST /api/estoque/movimentacao (RetornoVazia)
```

---

*Documento gerado em 28/04/2026. Para dúvidas técnicas ou novas funcionalidades, abra uma nova sessão do Claude Code citando o `CLAUDE.md`.*
