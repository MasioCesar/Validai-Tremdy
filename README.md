<div align="center">

# Validaí

**Sistema de Suporte à Decisão (DSS) inteligente para avaliação e seleção de negócios inovadores**

Tremdy Soluções LTDA · parceria GEDAI/UFAL
_(Group of Engineering in Decision-Making and Artificial Intelligence — Universidade Federal de Alagoas)_

`React + TypeScript` · `FastAPI + Python` · `PostgreSQL/JSONB (Neon)` · `AHP + TOPSIS` · `Machine Learning (scikit-learn)`

</div>

---

## 1. O que é o Validaí

Comitês de seleção de startups decidem, com frequência, na base da **intuição** — o que abre espaço para **vieses cognitivos** e falta de transparência. O Validaí transforma essa decisão em uma **análise multicritério auditável**: cada projeto é avaliado em dimensões críticas (Maturidade Tecnológica, Impacto Socioambiental, Viabilidade Financeira e Capacidade da Equipe), os critérios recebem **pesos objetivos**, e o sistema produz um **ranking reproduzível** — onde é possível responder *"por que o projeto X ficou acima do Y?"*.

O diferencial tecnológico é o **Machine Learning**: o sistema **aprende com decisões passadas** para calibrar os pesos dos critérios, reduzindo a dependência do julgamento humano puro.

> **Dimensões avaliadas:** TRL (Maturidade Tecnológica) · ESG (Impacto Socioambiental) · Viabilidade Financeira · Capacidade da Equipe.

---

## 2. O que já está pronto

| Épico | Entrega | Status |
|---|---|---|
| **F1 — Acesso & Permissões** | Login, RBAC por papel (guard de rota + de ação), validação de formulários (zod) | ✅ |
| **F2 — Persistência & Backend** | API FastAPI + PostgreSQL/JSONB (Neon), motor AHP/TOPSIS em Python, front consumindo a API real | ✅ |
| **F3 — Calibração Inteligente (ML)** | Dados históricos simulados, calibração de pesos via scikit-learn, painel comparativo AHP × ML | ✅ |
| F4 — Qualidade & Validação | Testes automatizados, usabilidade, refino MT3 | ⏳ |
| F5 — Processo & Documentação | Board/Issues/PRs (✅), wireframes, DSR | 🔄 |

---

## 3. Funcionalidades

### Papéis de acesso (RBAC)
| Papel | Dashboard | Projetos | Avaliação (AHP/ML) | Administração |
|---|:---:|:---:|:---:|:---:|
| **Administrador** | ✅ | ✅ (CRUD) | ✅ | ✅ |
| **Avaliador** | ✅ | ✅ (CRUD) | ✅ | — |
| **Gestor** | ✅ | ✅ (leitura) | — | — |

O controle é aplicado **no menu, nas rotas (não acessa nem por URL) e nas ações de escrita**.

### Módulos
- **Dashboard** — KPIs, ranking (TOPSIS), radar por dimensão, trilha de auditoria e **exportação CSV/PDF**.
- **Projetos** — CRUD completo com **formulário dinâmico** dirigido pelos critérios (validação 1..max via zod).
- **Avaliação** — **elicitação AHP** (comparação par-a-par), Razão de Consistência em tempo real, **calibração por ML** e ranking ao vivo.
- **Administração** — CRUD de usuários (papéis) e de critérios (dimensão, benefício/custo, escala, peso).

---

## 4. A lógica por trás (o coração do sistema)

O Validaí separa duas perguntas que comitês costumam **misturar** — e é nessa separação que o viés é mitigado:

### 4.1 AHP — *"o quanto cada critério importa?"* (gera os pesos)
**Analytic Hierarchy Process.** O avaliador compara as dimensões **duas a duas** na escala de Saaty (1–9): *"TRL é mais importante que ESG? Quanto?"*. Disso monta-se uma **matriz de comparação**.
- **Pesos:** normaliza-se cada coluna e tira-se a média das linhas → vetor de prioridades que **soma 100%**. Converte julgamento subjetivo em pesos numéricos.
- **Razão de Consistência (CR):** mede contradições no julgamento (se A≫B e B≫C, A deveria ser ≫≫C). **CR < 10%** é aceitável; acima disso o sistema avisa para revisar. É o "detector de incoerência".

### 4.2 TOPSIS — *"qual projeto é o melhor?"* (gera o ranking)
**Technique for Order Preference by Similarity to Ideal Solution.** Combina as **notas dos projetos** com os **pesos**. Intuição: *o melhor projeto é o mais próximo da solução ideal e o mais distante da pior*.
1. Monta a matriz projetos × critérios (notas brutas).
2. **Normaliza** as colunas (escalas comparáveis).
3. **Pondera** pelos pesos.
4. Define ideal e anti-ideal por critério, respeitando **benefício** (maior=melhor, ex. TRL) vs **custo** (menor=melhor, ex. investimento).
5. Mede a distância de cada projeto ao ideal (d⁺) e ao anti-ideal (d⁻).
6. **Proximidade = d⁻ / (d⁺ + d⁻)** ∈ [0,1] → ordena = ranking.

### 4.3 Machine Learning — *"o que as decisões passadas revelam?"* (calibra os pesos)
O diferencial do projeto. A partir de um histórico de decisões do comitê (aprovado/reprovado), uma **regressão logística (scikit-learn)** aprende **quanto cada critério realmente pesou** — e esses coeficientes viram pesos calibrados, que podem **substituir ou ser comparados** aos pesos do AHP.

**Validação honesta:** o histórico é gerado a partir de um vetor de **pesos "verdade-oculta"** que o modelo *não conhece*. O ML então tenta **recuperá-lo** só a partir das decisões. Resultado obtido com 150 decisões:

| Dimensão | ML recuperou | Verdade-oculta |
|---|---|---|
| TRL | 37% | 35% |
| ESG | 15% | 15% |
| Financeiro | 30% | 30% |
| Equipe | 18% | 20% |

> **Acurácia 76% · AUC 0.88 · erro médio de recuperação ≈ 1,2%.** O sistema realmente "aprende com decisões passadas".

---

## 5. Arquitetura

```
┌──────────────────────────┐   REST/JSON (camelCase)   ┌──────────────────────────┐
│  FRONTEND — React SPA     │ ────────────────────────▶ │  BACKEND — FastAPI        │
│  Vite · TS · Tailwind     │ ◀──────────────────────── │  Pydantic · OpenAPI       │
│  React Query · Zustand    │                           │  Auth · CRUD · /ranking   │
│  camada ValidaiApi        │                           │  /ml/calibrate            │
└──────────────────────────┘                           └────────────┬─────────────┘
        mock  ⇄  http (flag VITE_USE_MOCK)                           │
                                              ┌──────────────────────┴───────────────┐
                                              │  Núcleo Python  │  PostgreSQL (Neon)  │
                                              │  engine/ AHP·TOPSIS (NumPy)           │
                                              │  ml/ calibração (scikit-learn)        │
                                              │  tabelas + colunas JSONB              │
                                              └───────────────────────────────────────┘
```

**Princípio-chave:** a UI nunca acessa dados diretamente — sempre pela interface **`ValidaiApi`**. Existem duas implementações intercambiáveis: `mockApi` (dados em memória, para rodar o front sozinho) e `httpApi` (backend real). Troca-se com uma variável de ambiente, **sem alterar nenhum componente**.

### Estrutura de pastas
```
Validai-Tremdy/
├── src/                      # FRONTEND
│   ├── components/           # ui/ · layout/ · charts/
│   ├── features/             # auth/ · projects/ · evaluation/ · dashboard/ · admin/
│   ├── services/api/         # client.ts (ValidaiApi: mockApi + httpApi)
│   ├── services/mock/        # dados mockados
│   ├── domain/types.ts       # modelos do negócio
│   ├── lib/mcdm.ts           # motor AHP/TOPSIS (TS, no front)
│   ├── hooks/ · store/ · routes/
│
└── backend/                  # BACKEND (Python)
    ├── app/
    │   ├── main.py           # FastAPI + CORS + rotas
    │   ├── core/config.py    # settings (.env)
    │   ├── db/               # base.py (engine Neon) · models.py (JSONB)
    │   ├── engine/           # ahp.py · topsis.py (NumPy) — paridade com o front
    │   ├── ml/               # synthetic.py (dados) · calibration.py (scikit-learn)
    │   ├── routers/          # auth · users · criteria · projects · ranking · evaluations · ml
    │   ├── schemas.py        # Pydantic (camelCase = contrato do front)
    │   └── seed.py           # dados base
    └── alembic/              # migrações
```

### Modelo de dados (PostgreSQL + JSONB)
- `users`, `criteria`, `projects`, `evaluations`, `historical_decisions`, `audit_logs`.
- **JSONB** guarda o que é flexível/documental: notas por critério, matriz AHP, snapshot do ranking e logs de auditoria — atendendo ao requisito de bases **relacional e não-relacional** na mesma engine.

### Principais endpoints
`POST /auth/login` · `GET/POST/PATCH/DELETE /users` · `…/criteria` · `…/projects` · `POST /ranking` · `GET/POST /evaluations` · `POST /ml/calibrate` · `GET /health` · `GET /docs` (OpenAPI).

---

## 6. Stack tecnológica

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Zustand, React Hook Form + Zod, Recharts, lucide-react.

**Backend:** Python 3.12, FastAPI, Pydantic, SQLAlchemy 2.0, Alembic, PostgreSQL (Neon), NumPy, scikit-learn.

---

## 7. Como rodar

### Frontend (sozinho, com dados mockados)
```bash
npm install
npm run dev          # http://localhost:5173
```
Na tela de login use o **acesso rápido** (Administrador / Avaliador / Gestor).

### Backend (FastAPI + Neon)
```bash
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt

# configure o .env com a connection string do Neon:
#   DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require

.venv\Scripts\python -m alembic upgrade head      # cria o schema
.venv\Scripts\python -m app.seed                  # dados base
.venv\Scripts\python -m app.ml.synthetic          # histórico p/ o ML
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

### Frontend conectado ao backend
Crie um `.env` na raiz:
```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:8000
```
e rode `npm run dev`. O rodapé da barra lateral passa a indicar **"Fonte de dados: API"**.

---

## 8. Processo e metodologia

- **Design Science Research (Hevner et al., 2004)** — foco em construir um artefato útil e validável (MT2 → MT3).
- **GitHub** com **Issues + Pull Requests** obrigatórios e **GitHub Projects** (Kanban) organizado por épicos funcionais (F1–F5).
- Backlog completo em [`BACKLOG.md`](BACKLOG.md).

---

## 9. Roadmap (pós-MVP)
- **Lógica Fuzzy** para modelagem de incertezas (arquitetura já preparada em `engine/`).
- ML re-treinado com **decisões reais** acumuladas (hoje: dataset sintético controlado).
- Autenticação reforçada (JWT/RBAC server-side) e testes automatizados (pytest/Vitest).

---

<div align="center">
<sub>Protótipo acadêmico-tecnológico · Tremdy × GEDAI/UFAL</sub>
</div>
