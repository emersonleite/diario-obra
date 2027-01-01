# Diário de Obras

Sistema web para acompanhamento físico diário de obras e gestão de ocorrências críticas na construção civil, construído com **NestJS**, **Next.js** e infraestrutura AWS simulada localmente com **Floci**.

> **Status atual:** **Marcos 01, 02 e 03** concluídos (infraestrutura Floci + Terraform + ECS, autenticação JWT, obras, etapas com concorrência otimista, diário de obra transacional e telas `/login`, `/dashboard`, `/sites/[id]` e `/sites/[id]/logs/new`). Próximo passo: **Marco 04** ([`docs/04.md`](docs/04.md)).

---

## Arquitetura

O projeto simula localmente uma arquitetura em nuvem AWS usando **Floci** na rede Docker `daily-log-network`:

| Componente | Tecnologia / Serviço AWS Simulado | Porta / Acesso |
| :--- | :--- | :--- |
| **Floci** (`daily-log-floci`) | Gateway AWS local (RDS, SQS, S3, ECR, ECS) | `4566` (API & UI), `7001-7099` (RDS TCP) |
| **Backend** (`daily-log-backend`) | NestJS (Node 20 Alpine, TypeScript estrito, `nestjs-pino`) — simula **ECS** | `3001` |
| **Frontend** (`daily-log-frontend`) | Next.js (App Router, `output: 'standalone'`) — simula **ECS** | `3000` |

### Recursos provisionados no Floci
- **RDS PostgreSQL:** instância `daily-log-postgres-rds` (banco `daily_log_db`, usuário `postgres`).
- **SQS:** fila principal `daily-log-critical-incidents-queue` com `RedrivePolicy` (`maxReceiveCount: 3`) apontando para a DLQ `daily-log-critical-incidents-dlq`.
- **S3 (Evidências):** bucket `daily-log-incident-evidences` com CORS habilitado para uploads diretos via Presigned URLs.
- **ECR e ECS** (via Terraform): repositórios `daily-log-backend` e `daily-log-frontend`, cluster `daily-log-cluster` e serviços `daily-log-backend-service` e `daily-log-frontend-service`.

---

## Estrutura do Projeto

```text
diario-obra/
├── backend/                     # API NestJS (esqueleto observável, healthcheck, config tipada)
│   ├── src/
│   │   ├── modules/health/      # Endpoint GET /health
│   │   └── shared/              # Config, CorrelationIdMiddleware, Pino Logger, GlobalExceptionFilter
│   ├── .env.example
│   └── Dockerfile
├── frontend/                    # Aplicação Next.js (App Router, standalone para ECS)
│   ├── src/app/
│   ├── next.config.mjs
│   └── Dockerfile
├── infra/
│   ├── terraform/               # IaC (providers.tf, variables.tf, main.tf, outputs.tf)
│   ├── floci-init.sh            # Provisionamento automático para o perfil dev
│   └── deploy-floci.ps1         # Pipeline local (Terraform + ECR + ECS)
├── docs/                        # Especificação mestre e marcos 01 a 06
├── docker-compose.yml
└── .gitignore
```

---

## Pré-requisitos

- **Docker** e **Docker Compose** (ex.: Docker Desktop em execução).
- *(Opcional)* **AWS CLI v2** no host para consultas manuais ao Floci (os scripts já executam `aws` e `terraform` via containers Docker).

---

## Como Rodar

Existem **dois modos de execução** configurados no [`docker-compose.yml`](docker-compose.yml):

### Modo 1: Desenvolvimento com Hot-Reload (Docker Compose `dev`)

Sobe o Floci, executa o `floci-init` (provisionando RDS, SQS e S3) e inicia `backend` (`3001`) e `frontend` (`3000`) com hot-reload:

```powershell
docker compose --profile dev up --build
```

Para rodar em segundo plano:

```powershell
docker compose --profile dev up -d --build
```

### Modo 2: Fluxo Realista AWS no Floci (Terraform IaC + Pipeline CI/CD)

Neste modo, apenas o container `floci` sobe no Compose, e o script [`infra/deploy-floci.ps1`](infra/deploy-floci.ps1) executa o fluxo completo de infraestrutura e deploy:

1. **Suba apenas o Floci limpo** *(se já tiver rodado o Modo 1 antes, limpe o volume com `docker compose down -v` para evitar conflito de recursos já existentes com o Terraform)*:

   ```powershell
   docker compose up -d floci
   ```

2. **Execute o pipeline de deploy:**

   ```powershell
   .\infra\deploy-floci.ps1
   ```

   O script executa 5 etapas via containers (`hashicorp/terraform` e `amazon/aws-cli`):
   1. `terraform init` e `terraform apply` (ECR, RDS, SQS/DLQ, S3 e ECS).
   2. Login no ECR do Floci.
   3. `docker build --target production` e `docker push` do backend para o ECR.
   4. `docker build --target production` e `docker push` do frontend (`output: 'standalone'`) para o ECR.
   5. Rolling deploy no ECS (`aws ecs update-service --force-new-deployment`) para `backend` e `frontend`.

---

## Validação e URLs Úteis

- **Console Visual do Floci:** http://localhost:4566/_floci/ui
- **Status dos serviços do Floci:** http://localhost:4566/_floci/health
- **Frontend (modo dev):** http://localhost:3000
- **Backend Swagger UI (OpenAPI — apenas `NODE_ENV=development`):** http://localhost:3001/api/docs (schema JSON em `http://localhost:3001/api/docs-json`)
- **Gerar tipos TypeScript no Frontend (a partir do OpenAPI do Backend):**

  ```powershell
  docker compose --profile dev exec frontend npm run generate:types
  ```

- **Backend Healthcheck (com `x-correlation-id`):**

  ```powershell
  curl.exe -i -H "x-correlation-id: teste-daily-log-001" http://localhost:3001/health
  ```

### Inspecionar recursos no Floci via AWS CLI

```powershell
$env:AWS_ACCESS_KEY_ID="test"
$env:AWS_SECRET_ACCESS_KEY="test"
$env:AWS_DEFAULT_REGION="us-east-1"

# RDS
aws --endpoint-url http://localhost:4566 rds describe-db-instances --db-instance-identifier daily-log-postgres-rds

# SQS
aws --endpoint-url http://localhost:4566 sqs list-queues

# S3 e CORS
aws --endpoint-url http://localhost:4566 s3api list-buckets
aws --endpoint-url http://localhost:4566 s3api get-bucket-cors --bucket daily-log-incident-evidences
```

---

## Variáveis de Ambiente

As variáveis de conexão do backend com o Floci (RDS, SQS e S3) estão documentadas em [`backend/.env.example`](backend/.env.example) e carregadas de forma tipada em [`backend/src/shared/config/env.config.ts`](backend/src/shared/config/env.config.ts).

---

## Documentação e Roadmap

- [Especificação Mestre (`docs/SPEC_MASTER.md`)](docs/SPEC_MASTER.md)
- [Histórico de Mudanças e Decisões (`docs/CHANGELOG_DECISOES.md`)](docs/CHANGELOG_DECISOES.md)
- [Marco 01 — Infraestrutura Docker, Floci e Esqueleto do Backend/Frontend](docs/01.md)
- [Marco 02 — TypeORM, Auth, Obras (`sites`) + Login e Dashboard no Frontend](docs/02.md)
- [Marco 03 — Etapas (`stages`) e Diário de Obra (`logs`) no Backend e Frontend](docs/03.md)
- [Marco 04 — Ocorrências (`incidents`), Upload Direto S3 e SQS no Backend e Frontend](docs/04.md)
- [Marco 05 — Testes E2E, Polimento Frontend e Validação Final](docs/05.md)
- [Marco 06 (Opcional) — Segurança: Migração do JWT para Cookie `HttpOnly`](docs/06.md)
