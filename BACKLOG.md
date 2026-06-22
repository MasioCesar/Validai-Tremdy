# Backlog — Projeto Validaí (organizado por funcionalidade)

> **Meta de conclusão: 30/06/2026** (a entrega final é 03/07; deixamos folga).
> Como o desenvolvimento é assistido por Claude Code, o avanço é por
> **funcionalidade concluída**, não por calendário. As milestones do GitHub
> correspondem aos **épicos funcionais** abaixo. Cada item vira uma **Issue** e
> entra por **Pull Request**. Board sugerido: `A fazer` · `Fazendo` · `Concluído`.

**Labels:** `front` `backend` `ml` `dados` `testes` `docs` `processo` `rbac`
**Dependências:** F3 depende de F2 · F2 começa após (ou junto de) F1 · F5 é contínuo.

---

## F1 · Acesso & Permissões (RBAC)

### #1 Guard de rota por papel `front` `rbac`
`RequireRole` protegendo `/admin` (admin) e `/avaliacao` (admin, avaliador).
**Aceite:** gestor não acessa `/admin` nem por URL; é redirecionado.

### #2 Controle de ações de escrita por papel `front` `rbac`
Esconder/desabilitar criar/editar/excluir e salvar avaliação conforme o papel.
**Aceite:** avaliador não vê botões de admin; gestor não vê ações de escrita.

### #3 Validação dos formulários com zod `front`
Schemas zod + react-hook-form: faixa `1..max`, obrigatórios, mensagens.
**Aceite:** não é possível salvar projeto com nota fora da faixa.

---

## F2 · Persistência & Backend

### #4 Scaffold do backend `backend`
`backend/` com FastAPI, estrutura de pastas, `core/config.py` (.env), CORS.
**Aceite:** `GET /health` responde; OpenAPI em `/docs`.

### #5 Modelagem relacional + JSONB `dados`
SQLAlchemy 2.0 + Alembic: `users`, `projects`, `criteria`, `evaluations`
(JSONB para `scores`, matriz AHP e logs de auditoria).
**Aceite:** `alembic upgrade head` cria o schema no Postgres.

### #6 Endpoints espelhando o contrato do front `backend`
`auth`, `projects` (CRUD), `criteria` (CRUD), `evaluations`, `ranking` —
mesmos formatos da interface `ValidaiApi`.
**Aceite:** respostas batem com os tipos de `src/domain/types.ts`.

### #7 Adaptador HTTP no front `front`
Implementar `httpApi` (fetch) e honrar `VITE_USE_MOCK` / `VITE_API_URL`
(hoje lidos mas ignorados em `src/services/api/client.ts`).
**Aceite:** com `VITE_USE_MOCK=false` a UI fala com o backend sem mudar componente.

---

## F3 · Calibração Inteligente (ML) — o diferencial

### #8 Seed de histórico simulado `dados` `ml`
Script gera ~40 projetos e ~15 rodadas de avaliação a partir de um vetor de
**pesos "verdade-oculta" + ruído** (as "decisões passadas").
**Aceite:** `python -m app.seed` popula o banco de forma reprodutível.

### #9 Calibração de pesos por ML `ml`
`POST /ml/calibrate`: regressão logística (scikit-learn) sobre aprovado/reprovado
→ pesos calibrados + métricas (acurácia/AUC) + **erro vs. verdade-oculta**.
**Aceite:** pesos recuperados próximos da verdade-oculta (erro abaixo da tolerância).

### #10 Painel de calibração + AHP × ML `front` `ml`
Seção que mostra os pesos calibrados, botão "aplicar ao ranking" e a comparação
**pesos AHP (humano) × pesos ML (histórico)**.
**Aceite:** aplicar os pesos sugeridos recalcula o ranking na tela.

---

## F4 · Qualidade & Validação (MT3)

### #11 Testes do motor (Python) `testes`
pytest: AHP (CR conhecido), TOPSIS (ranking esperado), recuperador de pesos (tolerância).
**Aceite:** `pytest` verde.

### #12 Testes do motor (front) `testes`
Vitest cobrindo `ahp`, `topsis`, `applyDimensionWeights`.
**Aceite:** `npm test` verde.

### #13 Coleta de usabilidade `front`
Modal "avaliar esta tela" (nota + comentário) — instrumento para testes com NITs/incubadoras.
**Aceite:** feedback é registrado e listável.

### #14 Refino MT3 `front`
Estados (loading/empty/error) consistentes, responsividade e acessibilidade básica.
**Aceite:** navegação por teclado e foco visíveis; layout ok em mobile.

---

## F5 · Processo & Documentação (contínuo)

### #15 GitHub Projects + Issues `processo`
Board (A fazer/Fazendo/Concluído) + milestones por épico (F1–F5) + estas Issues.
**Aceite:** board ativo com as issues cadastradas e rotuladas.

### #16 Artefato de wireframes `docs`
`docs/wireframes.md` com screenshots das telas (login, dashboard, projetos, avaliação, admin).
**Aceite:** arquivo versionado com as telas e legendas.

### #17 Rastreabilidade DSR (Hevner) `docs`
`docs/dsr.md` de 1 página: problema → objetivos → artefato → avaliação.
**Aceite:** documento liga o protótipo às diretrizes de Hevner et al. (2004).

### #18 Documentação final `docs`
CHANGELOG, prints e README atualizado (como rodar front + backend).
**Aceite:** um novo dev sobe o projeto seguindo só o README.
