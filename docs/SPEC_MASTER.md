# MASTER SPEC: Diário de Obras

## 1. Visão Geral e Domínio
Sistema web para acompanhamento físico diário de obras e gestão de ocorrências críticas na construção civil.
- **Perfis de Acesso (RBAC):**
  - `ADMIN` (Engenheiro Coordenador): Cria obras, etapas, visualiza dashboards e encerra ocorrências.
  - `FIELD_USER` (Mestre de Obra): Registra diários de obra e abre ocorrências com evidências fotográficas.

## 2. Topologia de Infraestrutura (Instâncias Separadas)
Ambiente local orquestrado via Docker Compose e IaC simulando arquitetura AWS na rede `daily-log-network`:
1. `floci` (Simulador AWS): Provê RDS (PostgreSQL), SQS (fila de alertas críticos + DLQ), S3 (armazenamento de fotos), ECR e ECS.
2. `backend` (Node/NestJS): API REST + Worker consumidor de fila. Comunica-se com o Floci via AWS SDK v3 e TypeORM. Roda com hot-reload no perfil `dev` do Compose ou via **ECR + ECS** no Floci.
3. `frontend` (Next.js): Aplicação web desacoplada (`output: 'standalone'`). Comunica-se exclusivamente com o `backend` via HTTP REST e faz upload direto ao S3 via Presigned URLs. Roda no perfil `dev` do Compose ou via **ECR + ECS** no Floci.
4. **Provisionamento e Deploy:**
   - **Modo Dev (`--profile dev`):** `floci-init.sh` provisiona RDS, SQS e S3 automaticamente para desenvolvimento rápido.
   - **Modo AWS Simulada (IaC + CI/CD):** **Terraform** (`infra/terraform/`) provisiona a infraestrutura de forma idempotente e `infra/deploy-floci.ps1` executa build/push no ECR e rolling deploy no ECS para `backend` e `frontend`.

## 3. Modelo de Dados (4 Entidades Inter-relacionadas)
1. `ConstructionSite` (Obra): id, name, location, status (PLANNING, IN_PROGRESS, COMPLETED — transição manual unidirecional), expectedEndDate.
2. `WorkStage` (Etapa): id, siteId (FK), name, plannedPercentage, completedPercentage, version (`@VersionColumn` para concorrência otimista).
3. `DailyLog` (Diário de Obra): id, siteId (FK), stageId (FK), date, weather (SUNNY, CLOUDY, RAINY), workforceCount, progressDelta, notes. Restrição: `UNIQUE (stageId, date)` (no máximo 1 diário por etapa na mesma data).
4. `Incident` (Ocorrência): id, dailyLogId (FK), title, description, severity (LOW, MEDIUM, HIGH), status (OPEN, RESOLVED), photoKey (chave no S3), photoContentType, photoSizeBytes, photoUploadedAt.

```mermaid
erDiagram
    ConstructionSite {
        uuid id PK
        string name
        string location
        string status "PLANNING | IN_PROGRESS | COMPLETED"
        date expectedEndDate
    }

    WorkStage {
        uuid id PK
        uuid siteId FK
        string name
        decimal plannedPercentage
        decimal completedPercentage
        int version "VersionColumn"
    }

    DailyLog {
        uuid id PK
        uuid siteId FK
        uuid stageId FK "UK(stageId, date)"
        date date "UK(stageId, date)"
        string weather "SUNNY | CLOUDY | RAINY"
        int workforceCount
        decimal progressDelta
        text notes
    }

    Incident {
        uuid id PK
        uuid dailyLogId FK
        string title
        text description
        string severity "LOW | MEDIUM | HIGH"
        string status "OPEN | RESOLVED"
        string photoKey "S3 object key"
        string photoContentType "nullable"
        int photoSizeBytes "nullable"
        datetime photoUploadedAt "nullable"
    }

    ConstructionSite ||--o{ WorkStage : "1:N - possui"
    ConstructionSite ||--o{ DailyLog : "1:N - registra"
    WorkStage ||--o{ DailyLog : "1:N - recebe avanco"
    DailyLog ||--o{ Incident : "1:N - origina"
```

> **Legenda (Crow's Foot):** `||--o{` indica relação **1:N** (um registro obrigatório à esquerda para zero ou muitos registros à direita).

**Fluxo operacional entre as entidades:**
1. **Planejamento (`ADMIN`):** o Engenheiro Coordenador cria a obra (`ConstructionSite`) e cadastra suas frentes/etapas (`WorkStage`) com o percentual planejado (`plannedPercentage`).
2. **Registro em campo (`FIELD_USER`):** o Mestre de Obra lança o diário do dia (`DailyLog`) vinculado à obra e a uma etapa, informando clima, efetivo e avanço físico (`progressDelta`). Na mesma transação atômica, o `completedPercentage` da `WorkStage` é atualizado com controle de concorrência otimista (`version`).
3. **Ocorrências e evidências (`FIELD_USER`):** a partir de um `DailyLog`, podem ser abertas ocorrências (`Incident`) com foto enviada diretamente ao S3 (via Presigned URL) e referenciada por `photoKey`. Ocorrências com severidade `HIGH` disparam alertas na fila SQS.
4. **Acompanhamento e encerramento (`ADMIN`):** o Engenheiro Coordenador monitora os dashboards de avanço e marca ocorrências como resolvidas (`RESOLVED`).

## 4. Diretrizes Arquiteturais e System Design (Obrigatórios)
- **Monólito Modular Pragmático (Backend NestJS):**
  - Todos os módulos (`auth`, `sites`, `stages`, `logs`, `incidents`, `health`, `shared`) seguem a arquitetura pragmática padrão NestJS (`entities/`, `dto/`, `*.service.ts`, `*.controller.ts`, `*.module.ts`), mantendo regras de domínio bem encapsuladas nos Services/Entidades sem duplicar modelos `Domain <-> ORM`.
- **Arquitetura do Frontend (MVVM Leve com Custom Hooks):**
  - `app/` e `components/`: **Views** declarativas e puras (sem chamadas `fetch` diretas; recebem estado e callbacks via props para facilitar testes unitários).
  - `hooks/`: **ViewModels** (Custom Hooks gerenciando estado, loading, erros de API e ações de tela).
  - `services/api.ts` e `types/api.d.ts`: camada de acesso HTTP e contratos gerados via OpenAPI.
  - **Testes no Frontend:** arquitetura preparada para testes unitários de componentes/ViewModels, aplicados de forma seletiva apenas nos fluxos críticos (sem exigir cobertura total), confirmando com o usuário antes quais componentes testar.
- **Conceitos de System Design Aplicados:**
  1. **Observabilidade:** `Correlation-ID` propagado via middleware HTTP, injetado em todos os logs JSON estruturados (`nestjs-pino`) e enviado como MessageAttribute nas mensagens SQS.
  2. **Transações Atômicas:** Criação de `DailyLog` e atualização do `completedPercentage` da `WorkStage` devem ocorrer na mesma transação (`DataSource.transaction` / `QueryRunner`).
  3. **Concorrência Otimista:** Uso de `@VersionColumn()` em `WorkStage` para impedir sobrescrita silenciosa de avanço físico simultâneo (retornando HTTP 409 Conflict).
  4. **Presigned URLs (S3):** Upload de fotos de ocorrências feito diretamente do Next.js para o bucket S3 no Floci usando URL assinada gerada pelo NestJS.
  5. **Idempotência no SQS:** Tabela de controle (`processed_messages`) no PostgreSQL para garantir que mensagens duplicadas na fila SQS não processem alertas duas vezes.
  6. **Contrato de API (OpenAPI):** Backend expõe documentação Swagger (`/api/docs`) e schema OpenAPI (`/api/docs-json`) **somente em `NODE_ENV=development`**; o Frontend gera seus tipos TypeScript (`src/types/api.d.ts`) via `openapi-typescript`, mantendo os projetos desacoplados sem duplicação manual de contratos.

## 5. Regras de Geração de Código
- TypeScript estrito (`strict: true`).
- **Sem prefixo `I` em interfaces:** nomeie contratos pelo papel semântico (ex.: `StorageService`, `SiteSummary`).
- **Sem `if (...) return;` inline:** sempre utilize chaves `{ ... }` em blocos `if`.
- **Sem números mágicos ou strings soltas:** use `enum` ou constantes nomeadas (ex.: `HttpStatus` no backend e `HttpStatusCode` no frontend).
- Código limpo, funções pequenas, nomes semânticos e tratamento global de exceções (Exception Filter).
- Gere arquivos completos e prontos para rodar, sem omitir trechos com `// ... restante do código`.
