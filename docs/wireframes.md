# Wireframes — Validaí

Documentação visual das telas do protótipo MT3. As capturas originais ficam em [`screenshots/`](../screenshots/).

## Mapa de acesso por papel

| Tela | Administrador | Avaliador | Gestor |
|---|:---:|:---:|:---:|
| Login | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ (somente leitura) |
| Projetos — listagem | ✅ CRUD | ✅ CRUD | ✅ leitura |
| Projetos — ver detalhe | ✅ | ✅ | ✅ |
| Projetos — novo / editar | ✅ | ✅ | — |
| Avaliação (AHP + ML) | ✅ | ✅ | — |
| Administração | ✅ | — | — |

> **Administrador** e **Avaliador** compartilham as mesmas telas, exceto **Administração**, exclusiva do Administrador.  
> **Gestor** acessa apenas **Dashboard** e **Projetos** em modo leitura (sem Avaliação nem Administração).

---

## 1. Login (todos os papéis)

**Rota:** `/login`

![Login — e-mail institucional e acesso rápido por papel](../screenshots/login.png)

Tela de entrada com e-mail institucional e botão **Entrar**. Na demo, três atalhos de acesso rápido direcionam ao fluxo de cada papel:

- **Administrador**
- **Avaliador**
- **Gestor**

---

## 2. Telas compartilhadas — Administrador e Avaliador

Layout comum: barra lateral (Dashboard, Projetos, Avaliação), cabeçalho com nome/papel do usuário e área principal.

### 2.1 Dashboard de Resultados

**Rota:** `/`

![Dashboard de Resultados — ranking TOPSIS, radar e trilha de auditoria](../screenshots/admin_dashboard.png)

Painel consolidado do ranking TOPSIS:

| Bloco | Conteúdo |
|---|---|
| KPIs | Projetos avaliados, melhor colocado, critérios ativos, método (AHP + TOPSIS) |
| Ranking de projetos | Gráfico de barras horizontais — proximidade à solução ideal (0–100) |
| Perfil por dimensão | Radar TRL · ESG · Financeiro · Equipe, com seletor de projeto |
| Trilha de auditoria | Tabela detalhada (#, projeto, proximidade, notas por dimensão) + exportação **CSV** / **PDF** |

### 2.2 Projetos — listagem

**Rota:** `/projetos`

![Projetos — listagem com cards e ações CRUD](../screenshots/admin_projetos.png)

Grade de cards com nome, estágio (MVP / Tração / Escala), descrição, setor e data. Ações por card:

- **Ver** — detalhe do projeto
- **Editar** — formulário de edição
- **Excluir** — remoção do cadastro

Botão **+ Novo projeto** no canto superior direito.

### 2.3 Projetos — novo

**Rota:** `/projetos/novo`

![Projetos — formulário de novo projeto](../screenshots/admin_projetos_novo_projeto.png)

Formulário dinâmico em duas seções:

1. **Dados do negócio** — nome, descrição, setor, estágio, equipe
2. **Notas por critério** — campos numéricos (escala 1–9) agrupados pelas 4 dimensões e 8 critérios configurados no sistema

Ações: **Cancelar** · **Salvar projeto**

### 2.4 Projetos — detalhe

**Rota:** `/projetos/:id`

![Projetos — detalhe do projeto AgroSense](../screenshots/admin_projetos_ver.png)

Visualização somente leitura do projeto selecionado:

- Metadados (setor, estágio, equipe)
- **Notas por critério** com barras de progresso por dimensão
- Ações: **Editar** · **Excluir** · link **← Voltar**

### 2.5 Projetos — editar

**Rota:** `/projetos/:id/editar`

![Projetos — formulário de edição](../screenshots/admin_projetos_editar_projetos.png)

Mesma estrutura do formulário de criação, pré-preenchida com os dados do projeto. Critérios carregados da configuração do sistema.

### 2.6 Avaliação — Elicitação AHP

**Rota:** `/avaliacao`

![Avaliação — elicitação AHP, pesos, ranking TOPSIS e calibração ML](../screenshots/admin_avaliação.png)

Módulo de suporte multicritério em tempo real:

| Seção | Descrição |
|---|---|
| Comparações par-a-par | 6 pares entre dimensões (escala de Saaty 1–9) |
| Pesos calibrados | Vetor de prioridades (soma = 100%) + badge **CR** (Razão de Consistência) |
| Ranking resultante | Barras TOPSIS recalculadas ao vivo + **CSV** / **PDF** / **Salvar** |
| Calibração por ML | Botão **Calibrar com histórico** (regressão logística sobre decisões passadas) |
| Histórico de avaliações | Rodadas salvas para auditoria e futura calibração |

---

## 3. Telas exclusivas — Administrador

### 3.1 Administração — visão geral

**Rota:** `/admin`

![Administração — usuários RBAC e critérios de avaliação](../screenshots/admin_administração.png)

Dois painéis lado a lado:

**Usuários & papéis (RBAC)** — lista de usuários com badge de papel (Administrador / Avaliador / Gestor) e ações editar/excluir. Botão **+ Novo**.

**Critérios de avaliação** — lista dos 8 critérios agrupados por dimensão, com badge de sentido (*benefício* ou *custo*). Botão **+ Novo**.

### 3.2 Modal — Novo usuário

![Administração — modal novo usuário](../screenshots/admin_administração_usuario_novo.png)

Campos: **Nome**, **E-mail**, **Papel** (select). Ações: **Cancelar** · **Salvar**.

### 3.3 Modal — Editar usuário

![Administração — modal editar usuário](../screenshots/admin_administração_usuário_editar.png)

Mesmos campos, pré-preenchidos. Permite alterar nome, e-mail e papel RBAC.

### 3.4 Modal — Novo critério

![Administração — modal novo critério](../screenshots/admin_administração_critério_novo.png)

Campos:

- **Nome do critério**
- **Dimensão** (TRL · ESG · Financeiro · Equipe)
- **Sentido** — benefício (maior = melhor) ou custo (menor = melhor)
- **Escala máxima** (padrão 9)
- **Peso manual (0–1)** — opcional; sobrescrito pela elicitação AHP

### 3.5 Modal — Editar critério

![Administração — modal editar critério](../screenshots/admin_administração_criterio_editar.png)

Mesma estrutura do modal de criação, com dados do critério selecionado.

---

## 4. Telas do Gestor (somente leitura)

Menu reduzido: **Dashboard** e **Projetos** (sem Avaliação nem Administração). Sem ações de escrita.

### 4.1 Dashboard de Resultados

**Rota:** `/`

![Gestor — Dashboard de Resultados](../screenshots/gestor_dashboard.png)

Mesmo conteúdo analítico do Administrador/Avaliador (KPIs, ranking, radar, trilha de auditoria com exportação). Usuário de exemplo: **Carla Mendes · Gestor**.

### 4.2 Projetos — listagem (leitura)

**Rota:** `/projetos`

![Gestor — Projetos em modo leitura](../screenshots/gestor_projetos.png)

Grade de cards idêntica à dos demais papéis, porém **sem** botão **+ Novo projeto** e **sem** ações Editar/Excluir — apenas **Ver** em cada card.

---

## 5. Navegação resumida

```
Login
 ├── Administrador / Avaliador
 │    ├── Dashboard
 │    ├── Projetos
 │    │    ├── Listagem
 │    │    ├── Novo projeto
 │    │    ├── Ver detalhe
 │    │    └── Editar
 │    ├── Avaliação (AHP + ML)
 │    └── [Administração]          ← somente Administrador
 │         ├── Usuários (CRUD)
 │         └── Critérios (CRUD)
 │
 └── Gestor
      ├── Dashboard (leitura)
      └── Projetos (leitura — Ver)
```

---

## 6. Convenções visuais

- **Layout:** sidebar fixa + cabeçalho + área de conteúdo em cards brancos sobre fundo cinza claro
- **Identidade:** logo Validaí · Tremdy × GEDAI/UFAL
- **Papéis:** badge colorido no perfil (Administrador · Avaliador · Gestor)
- **Protótipo:** rodapé da sidebar indica *Fonte de dados: mockada (protótipo)*
