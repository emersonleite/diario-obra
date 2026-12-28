# MASTER SPEC: Diário de Obras

## 1. Visão Geral e Domínio
Sistema web para acompanhamento físico diário de obras e gestão de ocorrências críticas na construção civil.
- **Perfis de Acesso (RBAC):**
  - `ADMIN` (Engenheiro Coordenador): Cria obras, etapas, visualiza dashboards e encerra ocorrências.
  - `FIELD_USER` (Mestre de Obra): Registra diários de obra e abre ocorrências com evidências fotográficas.

## 2. Topologia de Infraestrutura (Instâncias Separadas)
Ambiente local orquestrado via Docker Compose simulando arquitetura AWS:
1. `floci` (Simulador AWS): Provê RDS (PostgreSQL), SQS (fila de alertas críticos) e S3 (armazenamento de fotos).
2. `backend` (Container Node/NestJS): API REST + Worker consumidor de fila. Comunica-se com o Floci via AWS SDK v3 e TypeORM.
3. `frontend` (Container Next.js): Aplicação web desacoplada. Comunica-se exclusivamente com o `backend` via HTTP REST e faz upload direto ao S3 via Presigned URLs.

## 3. Modelo de Dados (4 Entidades Inter-relacionadas)
1. `ConstructionSite` (Obra): id, name, location, status (PLANNING, IN_PROGRESS, COMPLETED), expectedEndDate.
2. `WorkStage` (Etapa): id, siteId (FK), name, plannedPercentage, completedPercentage, version (`@VersionColumn` para concorrência otimista).
3. `DailyLog` (Diário de Obra): id, siteId (FK), stageId (FK), date, weather (SUNNY, CLOUDY, RAINY), workforceCount, progressDelta, notes.
4. `Incident` (Ocorrência): id, dailyLogId (FK), title, description, severity (LOW, MEDIUM, HIGH), status (OPEN, RESOLVED), photoKey (chave no S3).

## 4. Diretrizes Arquiteturais e System Design (Obrigatórios)
- **Arquitetura Híbrida (Monólito Modular):**
  - Módulos Core (`stages`, `logs`, `incidents`): Clean Architecture Estrita (`Domain` puro sem decorators de framework -> `Application` UseCases -> `Infrastructure` TypeORM/AWS -> `Presentation` Controllers).
  - Módulos de Apoio (`auth`, `sites`, `shared`): Arquitetura Pragmática padrão NestJS.
- **Conceitos de System Design Aplicados:**
  1. **Observabilidade:** `Correlation-ID` propagado via middleware HTTP, injetado em todos os logs JSON estruturados (`nestjs-pino`) e enviado como MessageAttribute nas mensagens SQS.
  2. **Transações Atômicas:** Criação de `DailyLog` e atualização do `completedPercentage` da `WorkStage` devem ocorrer na mesma transação (`DataSource.transaction` / `QueryRunner`).
  3. **Concorrência Otimista:** Uso de `@VersionColumn()` em `WorkStage` para impedir sobrescrita silenciosa de avanço físico simultâneo (retornando HTTP 409 Conflict).
  4. **Presigned URLs (S3):** Upload de fotos de ocorrências feito diretamente do Next.js para o bucket S3 no Floci usando URL assinada gerada pelo NestJS.
  5. **Idempotência no SQS:** Tabela de controle (`processed_messages`) no PostgreSQL para garantir que mensagens duplicadas na fila SQS não processem alertas duas vezes.

## 5. Regras de Geração de Código
- TypeScript estrito (`strict: true`).
- Código limpo, funções pequenas, nomes semânticos e tratamento global de exceções (Exception Filter).
- Gere arquivos completos e prontos para rodar, sem omitir trechos com `// ... restante do código`.
