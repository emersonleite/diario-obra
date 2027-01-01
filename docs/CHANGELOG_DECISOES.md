# Histórico de Mudanças e Decisões (Além da Spec Inicial)

Registro cronológico de todos os pedidos de alteração, evoluções arquiteturais e decisões de escopo que mudaram ou complementaram a especificação inicial (`docs/SPEC_MASTER.md` e marcos `01`–`06`).

| Data | Categoria | Mudança / Decisão | Arquivos / Marcos Afetados |
| :--- | :--- | :--- | :--- |
| 2026-12-28 | Infra & Deploy | Adição de **Terraform IaC** (`infra/terraform/`) + pipeline local `infra/deploy-floci.ps1`, isolando `backend`, `frontend` e `floci-init` no perfil `dev` do `docker-compose.yml`. | `docker-compose.yml`, `infra/terraform/`, `infra/deploy-floci.ps1`, `docs/SPEC_MASTER.md` |
| 2026-12-28 | Nomenclatura | Alteração do nome do projeto de *"RDO Digital & Controle de Frentes de Serviço"* para **"Diário de Obras"** e dos prefixos técnicos de `rdo-*` / `rdo_` para **`daily-log-*`** / **`daily_log_`**. | `docs/`, `backend/`, `frontend/`, `infra/`, `docker-compose.yml` |
| 2026-12-28 | Domínio (`DailyLog`) | Restrição de unicidade: no máximo **1 `DailyLog` por `(stageId, date)`** (`UNIQUE` no banco + `409 Conflict` em duplicidade). | `docs/SPEC_MASTER.md`, `docs/03.md`, `backend/src/modules/logs/` |
| 2026-12-28 | Domínio (`ConstructionSite`) | Transição manual **unidirecional** de `ConstructionSite.status` (`PLANNING` → `IN_PROGRESS` → `COMPLETED`, sem retrocesso). | `docs/SPEC_MASTER.md`, `docs/02.md`, `backend/src/modules/sites/` |
| 2026-12-28 | Domínio (`Incident`) & Escopo | Inclusão de metadados da evidência S3 (`photoContentType`, `photoSizeBytes`, `photoUploadedAt`); geração de **PDF** mantida **fora do escopo**. | `docs/SPEC_MASTER.md`, `docs/04.md` |
| 2026-12-28 | Processo | Reorganização dos marcos `02`–`05` em **entregas verticais** (Backend + Frontend juntos) divididas em **subetapas com checkpoints** de verificação. | `docs/02.md`–`05.md`, `README.md` |
| 2026-12-28 | Processo / IA | Criação de `AGENTS.md` exigindo **plano prévio + autorização explícita** antes de modificar, criar ou remover arquivos. | `AGENTS.md` |
| 2026-12-29 | Contrato de API | Adoção de **OpenAPI/Swagger** (`@nestjs/swagger` ativo apenas em `NODE_ENV=development`) + geração de tipos no Frontend via `openapi-typescript` (`src/types/api.d.ts`). | `backend/src/main.ts`, `frontend/package.json`, `docs/` |
| 2026-12-29 | Estilo de Código | Proibição de prefixo `I` em nomes de interfaces (ex.: evitar `IWorkStageRepository`). | `AGENTS.md`, `docs/SPEC_MASTER.md`, `docs/03.md` |
| 2026-12-29 | Arquitetura Frontend & Testes | Adoção de **MVVM leve com Custom Hooks** (`hooks/` + `components/`) e **testes seletivos** no Frontend (confirmando antes com o usuário quais componentes testar). | `docs/SPEC_MASTER.md`, `docs/02.md`–`05.md` |
| 2026-12-29 | Infra Frontend | Troca do deploy do Frontend de `STATIC_EXPORT=true` (S3 + CloudFront) para **ECS (`output: 'standalone'`)** via ECR + ECS. | `frontend/next.config.mjs`, `frontend/Dockerfile`, `infra/`, `docs/SPEC_MASTER.md`, `docs/05.md`, `README.md` |
| 2026-12-30 | DX / Docker Windows | Habilitação de **hot-reload por polling** no `docker-compose.yml` (`CHOKIDAR_USEPOLLING`, `TSC_WATCHFILE=UsePolling`, `WATCHPACK_POLLING`). | `docker-compose.yml` |
| 2026-12-30 | Segurança (Opcional) | Migração do JWT de `localStorage` para **Cookie `HttpOnly`** postergada como etapa opcional no **Marco 06**. | `docs/06.md`, `README.md` |
| 2026-12-30 | Arquitetura Backend | Substituição da *Clean Architecture Estrita* nos módulos core por **Monólito Modular Pragmático** (padrão NestJS em todo o backend). | `docs/SPEC_MASTER.md`, `docs/03.md`, `docs/04.md` |
| 2027-01-01 | Estilo de Código | Proibição de `if (...) return;` inline (sempre usar chaves `{ ... }`), com refatoração dos arquivos existentes agendada na **Subetapa 03.4**. | `AGENTS.md`, `docs/SPEC_MASTER.md`, `docs/03.md` |
| 2027-01-01 | Processo / IA | Criação deste histórico (`docs/CHANGELOG_DECISOES.md`) e regra em `AGENTS.md` para registrar toda mudança futura além da spec inicial. | `AGENTS.md`, `docs/CHANGELOG_DECISOES.md`, `README.md` |
| 2027-01-01 | Estilo de Código | Proibição de números mágicos e strings soltas (uso de `enum` / constantes nomeadas como `HttpStatusCode`), com refatoração agendada na **Subetapa 03.4**. | `AGENTS.md`, `docs/SPEC_MASTER.md`, `docs/03.md` |
| 2027-01-01 | Infra / S3 (Floci) | Adição de `S3_PUBLIC_ENDPOINT_URL` (`http://localhost:4566`, `forcePathStyle: true`) para assinatura de Presigned URLs acessíveis pelo navegador no host. | `docs/04.md`, `docs/CHANGELOG_DECISOES.md` |
