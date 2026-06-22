"""Gera 'decisões passadas' simuladas para a calibração por ML.

A geração parte de um vetor de pesos VERDADE-OCULTA: cada projeto histórico é
aprovado/reprovado segundo uma utilidade ponderada por esses pesos (mais ruído).
Depois, o ML deve *recuperar* esses pesos a partir só das decisões — é a forma
de provar que o sistema "aprende com decisões passadas".
"""

import numpy as np

from app.seed import CRITERIA

# Pesos por dimensão que o "comitê" usou de verdade (mas que o sistema não conhece).
HIDDEN_DIMENSION_WEIGHTS = {"TRL": 0.35, "ESG": 0.15, "Financeiro": 0.30, "Equipe": 0.20}


def _hidden_criterion_weights() -> dict:
    """Distribui o peso oculto de cada dimensão igualmente entre seus critérios."""
    out = {}
    for c in CRITERIA:
        same = [x for x in CRITERIA if x["dimension"] == c["dimension"]]
        out[c["id"]] = HIDDEN_DIMENSION_WEIGHTS[c["dimension"]] / len(same)
    return out


def _feature(score: float, c: dict) -> float:
    """Nota normalizada 0..1, já orientada a benefício (custo é invertido)."""
    return score / c["max"] if c["direction"] == "benefit" else (c["max"] - score) / c["max"]


def generate(n: int = 150, seed: int = 42, noise_sd: float = 0.06) -> list[dict]:
    rng = np.random.default_rng(seed)
    hidden = _hidden_criterion_weights()

    projects = []
    utilities = []
    for _ in range(n):
        scores = {c["id"]: int(rng.integers(1, c["max"] + 1)) for c in CRITERIA}
        utility = sum(hidden[c["id"]] * _feature(scores[c["id"]], c) for c in CRITERIA)
        projects.append(scores)
        utilities.append(utility)

    # Limiar = mediana (classes equilibradas) + ruído de rótulo (decisão humana imperfeita).
    threshold = float(np.median(utilities))
    noise = rng.normal(0, noise_sd, size=n)

    return [
        {"scores": scores, "approved": bool(utilities[i] + noise[i] >= threshold)}
        for i, scores in enumerate(projects)
    ]


def seed_historical(n: int = 150) -> None:
    from sqlalchemy import delete

    from app.db.base import SessionLocal
    from app.db.models import HistoricalDecision
    from app.util import new_id

    data = generate(n)
    db = SessionLocal()
    try:
        db.execute(delete(HistoricalDecision))
        db.add_all([
            HistoricalDecision(id=new_id("h"), scores=d["scores"], approved=d["approved"])
            for d in data
        ])
        db.commit()
        approved = sum(1 for d in data if d["approved"])
        print(f"Histórico semeado: {len(data)} decisões ({approved} aprovadas, {len(data) - approved} reprovadas)")
    finally:
        db.close()


if __name__ == "__main__":
    seed_historical()
