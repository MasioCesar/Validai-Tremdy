"""TOPSIS — Technique for Order Preference by Similarity to Ideal Solution.

Ranqueia projetos pela proximidade à solução ideal, dadas as notas por critério
e os pesos calibrados. Porte fiel de src/lib/mcdm.ts.

As funções operam sobre estruturas simples (dicts), sem acoplamento ao ORM:
  criteria: [{"id","dimension","direction","max","weight"}]
  projects: [{"id","name","scores": {criterion_id: valor}}]
"""

import numpy as np

DIMENSIONS = ["TRL", "ESG", "Financeiro", "Equipe"]

DEFAULT_DIMENSION_WEIGHTS = {"TRL": 0.3, "ESG": 0.2, "Financeiro": 0.3, "Equipe": 0.2}


def topsis(projects: list[dict], criteria: list[dict]) -> list[dict]:
    if not projects or not criteria:
        return []

    # Matriz de decisão (alternativas x critérios) com as notas brutas.
    decision = np.array(
        [[float(p["scores"].get(c["id"], 0)) for c in criteria] for p in projects],
        dtype=float,
    )

    # 1. Normalização vetorial por coluna.
    denom = np.sqrt((decision**2).sum(axis=0))
    denom[denom == 0] = 1.0
    norm = decision / denom

    # 2. Matriz ponderada.
    weights = np.array([float(c["weight"]) for c in criteria])
    weighted = norm * weights

    # 3. Soluções ideal positiva e negativa (benefício x custo).
    directions = [c["direction"] for c in criteria]
    ideal_best = np.array([
        weighted[:, j].max() if directions[j] == "benefit" else weighted[:, j].min()
        for j in range(len(criteria))
    ])
    ideal_worst = np.array([
        weighted[:, j].min() if directions[j] == "benefit" else weighted[:, j].max()
        for j in range(len(criteria))
    ])

    # 4. Distâncias euclidianas e coeficiente de proximidade.
    results = []
    for i, p in enumerate(projects):
        d_plus = float(np.sqrt(((weighted[i] - ideal_best) ** 2).sum()))
        d_minus = float(np.sqrt(((weighted[i] - ideal_worst) ** 2).sum()))
        closeness = 0.0 if (d_plus + d_minus) == 0 else d_minus / (d_plus + d_minus)
        results.append({
            "projectId": p["id"],
            "projectName": p["name"],
            "closeness": closeness,
            "rank": 0,
            "dimensionScores": dimension_scores(p, criteria),
        })

    # 5. Ordenação e posição.
    results.sort(key=lambda r: r["closeness"], reverse=True)
    for i, r in enumerate(results):
        r["rank"] = i + 1
    return results


def dimension_scores(project: dict, criteria: list[dict]) -> dict:
    """Nota média (0..100) por dimensão, para os gráficos radar."""
    out = {}
    for dim in DIMENSIONS:
        dim_criteria = [c for c in criteria if c["dimension"] == dim]
        if not dim_criteria:
            out[dim] = 0
            continue
        pct = []
        for c in dim_criteria:
            raw = float(project["scores"].get(c["id"], 0))
            value = raw if c["direction"] == "benefit" else c["max"] - raw
            pct.append(value / c["max"] * 100)
        out[dim] = round(sum(pct) / len(pct))
    return out


def apply_dimension_weights(criteria: list[dict], dimension_weights: dict) -> list[dict]:
    """Distribui o peso de cada dimensão igualmente entre seus critérios."""
    out = []
    for c in criteria:
        same = [x for x in criteria if x["dimension"] == c["dimension"]]
        share = dimension_weights.get(c["dimension"], 0) / (len(same) or 1)
        out.append({**c, "weight": share})
    return out
