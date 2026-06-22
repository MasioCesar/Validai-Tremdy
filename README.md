# Validaí — Protótipo (MVP)

Sistema de Suporte à Decisão (DSS) para avaliação e seleção de negócios
inovadores. Tremdy Soluções LTDA · parceria GEDAI/UFAL.

Protótipo **estático e mockado**, mas com a arquitetura pronta para plugar um
backend real sem reescrever a interface.

## Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (tema azul/branco da marca)
- **React Router** (rotas + guarda de acesso por papel)
- **TanStack Query** (camada de dados) + **Zustand** (sessão)
- **Recharts** (ranking e radar) · **lucide-react** (ícones)
- **Motor MCDM próprio**: AHP (elicitação de pesos) + TOPSIS (ranqueamento)

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + build de produção
```

Na tela de login use o **acesso rápido** (Administrador / Avaliador / Gestor).

## Funcionalidades do MVP

- Login + **RBAC**: a navegação muda conforme o papel (admin/avaliador/gestor).
- **Dashboard**: KPIs, ranking (TOPSIS), radar por dimensão e trilha de auditoria.
- **Projetos**: listagem + **formulário dinâmico** dirigido pela config de critérios.
- **Avaliação (AHP)**: comparação par-a-par na escala de Saaty, com pesos,
  **Razão de Consistência (CR)** e ranking recalculados em tempo real.
- **Administração**: usuários/papéis e critérios (TRL, ESG, Financeiro, Equipe).

## Arquitetura de pastas

```
src/
├── components/   ui/ · layout/ · charts/      (apresentação reutilizável)
├── features/     auth/ · projects/ · evaluation/ · dashboard/ · admin/
├── services/     api/ (fachada)  ·  mock/ (dados)   ← camada intercambiável
├── domain/       types.ts                       (modelos do negócio)
├── lib/          mcdm.ts (AHP·TOPSIS) · cn.ts    (lógica pura, sem UI)
├── hooks/        useData.ts (React Query)
├── store/        session.ts (Zustand)
└── routes/       RequireAuth.tsx
```

## Trocar o mock por um backend real

A UI nunca fala com dados diretamente — sempre via `src/services/api/client.ts`,
que expõe a interface `ValidaiApi`. Hoje há a implementação `mockApi` (estado em
memória + atraso simulado). Para usar a API real:

1. Implemente `httpApi` (fetch/axios) cumprindo a mesma interface `ValidaiApi`.
2. Defina `VITE_USE_MOCK=false` e `VITE_API_URL` no `.env`.
3. Exporte `httpApi` em vez de `mockApi`.

Nenhum componente de tela precisa mudar.

## Próximos passos (pós-MVP)

- Backend FastAPI (PyDecision/NumPy) + persistência (PostgreSQL + JSONB).
- Calibração de pesos por **Machine Learning** (scikit-learn) a partir de
  decisões históricas.
- Lógica **Fuzzy** para modelagem de incertezas.
