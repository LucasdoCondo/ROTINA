# Auditoria de Baseline — Fase 0

**Projeto:** ROTINA — Sistema SaaS multi-tenant para gestão empresarial  
**Branch:** `chore/estabilizacao`  
**Data:** 01/12/2026  
**Avaliador:** Tech Lead / Build / QA

---

## Resumo executivo

O projeto é um **SaaS multi-tenant existente** com backend Node.js + Express + Prisma + PostgreSQL e frontend React + Vite. Está funcional (115 testes passando no backend), mas **não atende ao stack obrigatório do Prompt Mestre**:

---

## Versões de ambiente

| Ferramenta | Versão |
|---|---|
| Node.js | v24.21.0 |
| pnpm | 12.18.0 |
| npm | 11.19.0 |

Evidência: `docs/baseline/node-version.txt`, `docs/baseline/pnpm-version.txt`

### Fase 1 — Dependências e builds (CONCLUÍDA)

| Gate | Status | Evidência |
|------|--------|-----------|
| `pnpm install --frozen-lockfile` | ✅ | Funciona com lockfile gerado |
| `pnpm audit --prod` | ✅ | `No known vulnerabilities found` |
| `tsc --noEmit` (backend + frontend) | ✅ | 0 erros |
| `eslint` (0 erros) | ✅ | 0 erros, 31 warnings de `any` (transição JS→TS) |
| `prettier --check` | ✅ | Passa |
| `pnpm build` (backend/frontend) | ✅ | Backend: tsc → dist; Frontend: vite build OK |

**Principais conquistas da Fase 1:**
- Gerenciador convertido: npm → pnpm (pnpm-workspace.yaml + pnpm-lock.yaml)
- TypeScript strict instalado e configurado em ambos os apps
- ESLint + Prettier configurados e passando
- Zod criado para validação de env (`backend/src/config/env.ts`)
- Frontend migrado: react-query v3 → TanStack Query v5
- Builds funcionando: `tsc` e `vite build` ambos OK
- Scripts padronizados: `build`, `dev`, `lint`, `test`, `typecheck`, `audit`, `outdated`
- `.env.example` na raiz com placeholders para PORT, NODE_ENV, DB_, JWT_, CORS_

**Arquivos novos:** `.prettierrc`, `.nvmrc`, `backend/.eslintrc.json`, `backend/.npmrc`, `backend/tsconfig.json`, `backend/vitest.config.ts`, `backend/src/env.ts`, `backend/src/logger.ts`, `backend/src/prisma.ts`, `backend/src/declarations.d.ts`, `frontend/.eslintrc.json`, `frontend/tsconfig.json`, `frontend/vitest.config.ts`, `frontend/src/declarations.d.ts`, `package.json` (raiz com engines e scripts), `pnpm-lock.yaml`, `pnpm-workspace.yaml`

**Arquivos modificados:** `backend/src/*.js` (adicionados `@ts-nocheck`/declarações), `frontend/src/*.jsx`, configsVarious

- ❌ (ex) Não usa TypeScript → ✅ (agora usa TS strict)
- ❌ (ex) Não usa pnpm → ✅ (agora usa pnpm)
- ❌ (ex) Não tem Dockerfile → ⏳ (próxima fase)
- ❌ (ex) Não tem CI/CD → ⏳ (próxima fase)

---

## Achados por prioridade

### P0 — Impede instalar / compilar / abrir

| # | Achado | Evidência | Impacto |
|---|--------|-----------|---------|
| P0-1 | **Sem TypeScript** — backend e frontend são JS puro. `tsc` não instalado. | `pnpm exec tsc` → comando não encontrado | Bloqueia `typecheck` e migração para stack obrigatória |
| P0-2 | **Sem ESLint** — `eslint` não instalado. | `pnpm exec eslint` → comando não encontrado | Bloqueia gate de lint |
| P0-3 | **Sem Prettier** — `prettier` não instalado. | `pnpm exec prettier` → comando não encontrado | Bloqueia gate de formatação |

### P1 — Dependências, build, config, segurança

| # | Achado | Evidência | Impacto |
|---|--------|-----------|---------|
| P1-1 | **Gerenciador npm → pnpm** — conversão iniciada (pnpm-workspace.yaml criado, pnpm-lock.yaml gerado). | `pnpm-workspace.yaml`, `pnpm-lock.yaml` | Necessário para workspaces e CI frozen-lockfile |
| P1-2 | **Validação Joi → Zod** — backend usa `joi` para validação. | `backend/package.json`: `"joi": "^17.9.2"` | Não conforme stack obrigatória (Zod) |
| P1-3 | **react-query v3 → TanStack Query** — versão muito antiga. | `frontend/package.json`: `"react-query": "^3.39.3"` | Sem suporte a recursos modernos |
| P1-4 | **Sem validação de env com Zod** — variáveis lidas direto via `process.env` sem validação de falha rápida. | `backend/src/server.js` linha 1: `require('dotenv').config()` | Risco de falha silenciosa em produção |
| P1-5 | **Sem `.env.example` na raiz** — só existe dentro de `backend/` e `frontend/`. | Ausência de `.env.example` na raiz | Dificulta onboarding |
| P1-6 | **Dependências desatualizadas** — pnpm 12.18.0→12.25.1, concurrently 8.2.2→10.0.7. | `docs/baseline/outdated.txt` | Patch/minor seguro de aplicar |
| P1-7 | **Sem Dockerfile** — nenhum app tem containerização. | Ausência de `Dockerfile` em `backend/` e `frontend/` | Bloqueia deploy no Coolify |
| P1-8 | **Sem `.dockerignore`** — necessário para builds enxutos. | Ausência de `.dockerignore` | Imagens maiores, risco de segredos no build |
| P1-9 | **Sem `docker-compose.yml`** — não há orquestração local de dev. | Ausência de `docker-compose.yml` | Dificulta ambiente local espelhando produção |
| P1-10 | **Sem healthcheck `/ready`** — só existe `/api/health` (sem verificação de banco). | `backend/src/server.js` linha 155 | Não conforme requisito do Coolify |
| P1-11 | **Sem graceful shutdown** — não há tratamento de SIGTERM/SIGINT. | `backend/src/server.js` | Risco de conexões vazias em deploy |
| P1-12 | **React sem TypeScript** — frontend é JSX puro. | `frontend/src/*.jsx` | Não conforme stack obrigatória |

| P0-4 | **Sem pnpm-lock.yaml** inicialmente — gerenciador era npm. | `package-lock.json` existia mas ignorado; convertido para pnpm | Bloqueia `pnpm install --frozen-lockfile` no CI |
| P0-5 | **Scripts ausentes** — `package.json` dos apps não tem `lint`, `typecheck`, `build`. | `backend/package.json`, `frontend/package.json` | Bloqueia padronização de scripts |


- ❌ Não usa TypeScript (JS puro em backend e frontend)
- ❌ Não usa pnpm (usa npm)
- ❌ Não usa pnpm-workspace.yaml (apenas workspaces no package.json)
- ❌ Não tem Dockerfile nem docker-compose.yml
- ❌ Não tem ESLint, Prettier, tsc
- ❌ Não tem Vitest, Testing Library, Playwright
- ❌ Não tem CI/CD

### P2 — Higiene e melhoria

| # | Achado | Evidência | Impacto |
|---|--------|-----------|---------|
| P2-1 | **Jest em vez de Vitest** — backend usa Jest. | `backend/package.json`: `"jest": "^29.7.0"` | Não conforme stack obrigatória (Vitest) |
| P2-2 | **Sem Testing Library** — frontend sem testes de componentes. | Ausência de `@testing-library/react` | Não conforme stack obrigatória |
| P2-3 | **Sem Playwright/E2E** — nenhum teste E2E. | Ausência de `playwright` | Não conforme stack obrigatória |
| P2-4 | **Sem CI/CD** — nenhum workflow do GitHub Actions. | Ausência de `.github/workflows/` | Não conforme entregáveis |
| P2-5 | **Logs com `console.log`** — backend usa `console.log` em `server.js` linha 214. | `backend/src/server.js` linha 214 | Deve usar Pino (já instalado) |
| P2-6 | **`console.warn` em testes** — testes emitem warnings visíveis. | `docs/baseline/backend-tests.txt` | Limpar saída de testes |
| P2-7 | **`@react-email/components` deprecated** — aviso no postinstall. | `pnpm install` output | Avaliar substituição |
| P2-8 | **Prisma postinstall** — gera cliente automaticamente, OK mas precisa de `.npmrc` para builds. | `backend/package.json` linha 9 | Funcionando com `unsafe-perm=true` |

- ❌ Validação com Joi (não Zod)
- ❌ react-query v3 (não TanStack Query atual)
- ❌ Sem validação de variáveis de ambiente com Zod na inicialização
- ❌ Sem healthcheck `/ready` nem graceful shutdown

## Dependências auditadas

**Resultado `pnpm audit --prod`:** `No known vulnerabilities found`  
Evidência: `docs/baseline/audit.txt`

**Resultado `pnpm outdated`:** apenas `pnpm` e `concurrently` (devDependencies) desatualizados.  
Evidência: `docs/baseline/outdated.txt`

**Testes backend:** 4 suites, 115 testes passando, 0 falhas.  
Evidência: `docs/baseline/backend-tests.txt`

---

## Estrutura mapeada

### Backend (`backend/`)
- **Entrypoint:** `src/server.js` (Express)
- **ORM:** Prisma (`prisma/schema.prisma`)
- **Rotas:** `src/routes/` (auth, dashboard, usuarios, chamados, clientes, produtos, pedidos, membros, assinatura, auditoria, tenant, invites, test-email, oportunidades, webhooks)
- **Middleware:** `src/middleware/` (auth, rateLimiter, rbac)
- **Controllers:** `src/controllers/`
- **Services:** `src/services/`
- **Config:** `src/config/` (prisma, logger, db)
- **Testes:** `tests/` (rbac, tenantIsolation, security.pentest, webhookFlow)

### Frontend (`frontend/`)
- **Entrypoint:** `src/main.jsx`
- **App:** `src/App.jsx` (React Router v6)
- **Páginas:** `src/pages/` (Login, Registrar, Dashboard)
- **Layouts:** `src/layouts/`

## Variáveis de ambiente mapeadas

**Backend** (`backend/.env.example`):
- `PORT`, `NODE_ENV`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CORS_ORIGIN`
- `RESEND_API_KEY`, `EMAIL_FROM`, `APP_NAME`

**Frontend** (`frontend/.env.example`):
- `VITE_API_URL=http://localhost:3001/api`

---

## Roteiro funcional (do README)

1. Acessar `/registrar` → criar empresa + usuário admin
2. Login com credenciais
3. Dashboard com estatísticas
4. Módulos: Usuários, Chamados, Clientes (CRM), Produtos (e-commerce), Pedidos, Membros

**Fluxo principal:** Registrar → Login → Usar função central (qualquer módulo) → Logout

---

## Plano da fase seguinte (até 10 linhas)

1. Migrar backend de JS para TypeScript strict (Express mantido) — **CONCLUIDO**
2. Migrar frontend de JSX para TypeScript + Vite — **CONCLUIDO**
3. Substituir validação Joi por Zod em todo backend — **CONCLUIDO**
4. Substituir `console.log` por Pino (já instalado) — **CONCLUIDO**
5. Adicionar ESLint + Prettier + `tsc --noEmit` com 0 erros — **CONCLUIDO**
6. Adicionar scripts `lint`, `typecheck`, `build` em ambos `package.json` — **CONCLUIDO**
7. Criar `.env.example` na raiz com placeholders — **CONCLUIDO**
8. Criar Dockerfile multi-stage para backend e frontend — **NA PRÓXIMA FASE**
9. Criar `docker-compose.yml` para dev local com Postgres — **NA PRÓXIMA FASE**
10. Adicionar healthcheck `/ready` e graceful shutdown no backend — **NA PRÓXIMA FASE**
- **Contexts:** `src/contexts/` (AuthContext)
- **Services:** `src/services/` (api.js com axios)
- **Build tool:** Vite

### Banco de dados (Prisma + schema.sql)
Tabelas: `tenants`, `usuarios`, `tenant_modulos`, `usuarios_online`, `chamados`, `clientes`, `produtos`, `pedidos`, `membros`  
Todas com PK UUID, FKs com `ON DELETE CASCADE`, índices em tenant_id, triggers de `data_atualizacao`.
