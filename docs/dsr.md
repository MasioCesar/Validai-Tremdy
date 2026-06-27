# Rastreabilidade DSR — Validaí (Hevner et al., 2004)

> **Projeto:** Validaí · Tremdy × GEDAI/UFAL · protótipo MT3  
> **Referência:** Hevner, A. R.; March, S. T.; Park, J.; Ram, S. (2004). *Design Science in Information Systems Research.* MIS Quarterly, 28(1), 75–105.

---

## 1. Problema (relevância)

Comitês de seleção de startups e negócios inovadores em incubadoras, NITs e programas de aceleração tomam decisões **subjetivas e opacas**: critérios são misturados, pesos implícitos variam entre avaliadores e não há trilha auditável que responda *"por que o projeto A ficou acima do B?"*. Isso expõe o processo a **vieses cognitivos**, baixa **reprodutibilidade** e dificulta a **prestação de contas** perante gestores e investidores.

**Contexto de aplicação:** avaliação multicritério de projetos em dimensões TRL, ESG, viabilidade financeira e capacidade da equipe — domínio onde métodos de suporte à decisão (MCDM) são aplicáveis, mas raramente integrados a uma interface utilizável e calibrável por histórico.

| Diretriz Hevner | Como o problema atende |
|---|---|
| **G2 — Relevância do problema** | Problema organizacional real (seleção de inovação) com impacto em transparência e qualidade decisória. |
| **G7 — Comunicação** | Problema articulado para audiências técnica (MCDM/ML) e de gestão (comitês, incubadoras). |

---

## 2. Objetivos (fins da pesquisa)

Construir e validar um **artefato de suporte à decisão (DSS)** que:

1. **Separe** a elicitação de preferências (*"quanto cada critério importa?"*) do ranqueamento (*"qual projeto é o melhor?"*), mitigando confusão entre pesos e notas.
2. **Torne auditável** cada rodada de avaliação (matriz AHP, Razão de Consistência, ranking TOPSIS, exportação CSV/PDF).
3. **Calibre pesos** a partir de decisões históricas via Machine Learning, comparando elicitação humana (AHP) e padrões aprendidos (regressão logística).
4. **Controle acesso** por papéis (Administrador, Avaliador, Gestor) para uso em ambiente institucional.

| Diretriz Hevner | Como os objetivos atendem |
|---|---|
| **G6 — Design como processo de busca** | Objetivos delimitam o espaço de solução (AHP + TOPSIS + ML + RBAC) dentro das restrições acadêmico-empresariais do projeto, orientando a busca por um artefato eficaz dadas as leis do ambiente do problema (custo, prazo, stack institucional). |
| **G5 — Rigor da pesquisa** | Objetivos ancorados em corpos de conhecimento estabelecidos (MCDM, ML supervisionado, engenharia de software), com aplicação de métodos formais tanto na construção quanto na avaliação do artefato. |

---

## 3. Artefato (instanciação)

**Tipo (G1):** combina os quatro tipos de artefato propostos por March & Smith (1995, adotados por Hevner et al.) — *método* (algoritmos AHP/TOPSIS), *modelo* (calibração via regressão logística), e, predominantemente, *instantiation* — sistema implementado e demonstrável.

| Camada | Componente | Evidência no repositório |
|---|---|---|
| **Interface (MT3)** | SPA React/TypeScript com login, dashboard, CRUD de projetos, elicitação AHP, painel ML e administração RBAC | [`docs/wireframes.md`](wireframes.md), `src/features/` |
| **Motor de decisão** | AHP (pesos + CR) e TOPSIS (proximidade à solução ideal) | `src/lib/mcdm.ts`, `backend/app/engine/` |
| **Calibração inteligente** | Regressão logística sobre histórico aprovado/reprovado | `backend/app/ml/calibration.py`, `POST /ml/calibrate` |
| **Persistência** | API FastAPI + PostgreSQL/JSONB (Neon) | `backend/app/`, contrato `ValidaiApi` |
| **Governança** | RBAC em rotas, menu e ações de escrita | `src/routes/RequireRole.tsx`, `src/hooks/usePermissions.ts` |

**Fluxo decisório do artefato:** comparações par-a-par (AHP) → pesos calibrados (CR ≤ 10%) → notas por critério dos projetos → ranking TOPSIS → opcionalmente pesos ML sobrepostos ao ranking → snapshot salvo para auditoria.

| Diretriz Hevner | Como o artefato atende |
|---|---|
| **G1 — Design como artefato** | Entrega concreta (código + protótipo navegável), não apenas proposta conceitual. |
| **G4 — Contribuições** | *Artefato:* DSS híbrido AHP/TOPSIS/ML. *Fundação:* integração de elicitação subjetiva com calibração empírica. *Metodologia:* ciclo MT2→MT3 documentado em Issues/PRs. |

---

## 4. Avaliação

A utilidade, qualidade e eficácia do artefato são demonstradas por **métodos de avaliação** e **argumentos informados** (G3):

| Método | O que avalia | Resultado / status |
|---|---|---|
| **Demonstração técnica** | Correção dos algoritmos AHP e TOPSIS | Motores replicados front/back; CR e ranking recalculados em tempo real na tela de Avaliação |
| **Experimento controlado (ML)** | Recuperação de pesos "verdade-oculta" a partir de histórico sintético | Erro médio ≈ 1,2%; acurácia 76%; AUC 0,88 (150 decisões) — ver [`README.md`](../README.md) §4.3 |
| **Avaliação de instantiação** | Usabilidade e adequação ao fluxo do comitê | Wireframes versionados; protótipo MT3 navegável com dados mock ou API; acesso por papel validado (F1) |
| **Auditabilidade** | Rastreio da decisão | Trilha no dashboard, exportação CSV/PDF, evaluations persistidas com matriz AHP e snapshot do ranking |
| **Planejado (MT3/F4)** | Testes automatizados (pytest/Vitest) e usabilidade com NITs/incubadoras | Backlog #11–#13 |

| Diretriz Hevner | Como a avaliação atende |
|---|---|
| **G3 — Avaliação do design** | Combina avaliação analítica (métricas ML), experimental (dataset sintético controlado) e observacional (demo/wireframes). |
| **G5 — Rigor** | Métricas quantitativas (CR, proximidade TOPSIS, acurácia/AUC) complementam inspeção funcional do protótipo. |

---

## Mapa de rastreabilidade (resumo)

```
Problema                    Objetivos                      Artefato (MT3)              Avaliação
────────                    ─────────                      ──────────────              ─────────
Decisão opaca      →   Separação AHP/TOPSIS      →   EvaluationPage + mcdm   →   CR + ranking ao vivo
Vieses cognitivos →   Auditabilidade            →   Dashboard + export      →   CSV/PDF + JSONB
Pesos implícitos   →   Calibração ML             →   /ml/calibrate           →   AUC 0,88 · erro 1,2%
Multi-stakeholder  →   RBAC                      →   RequireRole + Admin     →   Gestor só leitura
```

**Ciclo DSR:** o protótipo MT3 materializa o artefato; a avaliação alimenta refinamentos (F4) e, futuramente, retreinamento com **decisões reais** — fechando o loop prescrito por Hevner et al. (2004) entre construção, demonstração e melhoria do design.
