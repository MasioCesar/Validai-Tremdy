"""Calibração de pesos por Machine Learning (scikit-learn).

Aprende, a partir das decisões passadas (aprovado/reprovado), o quanto cada
critério pesou na escolha — usando regressão logística. Os coeficientes viram
os pesos calibrados, que podem substituir/comparar os pesos elicitados via AHP.
"""

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import train_test_split


def _feature(score: float, c: dict) -> float:
    return score / c["max"] if c["direction"] == "benefit" else (c["max"] - score) / c["max"]


def calibrate(decisions: list[dict], criteria: list[dict]) -> dict:
    """decisions: [{"scores": {cid: val}, "approved": bool}]; criteria: dicts do motor."""
    if len(decisions) < 8 or not criteria:
        return {"error": "Histórico insuficiente para calibrar."}

    X = np.array([[_feature(d["scores"].get(c["id"], 0), c) for c in criteria] for d in decisions])
    y = np.array([1 if d["approved"] else 0 for d in decisions])

    if len(set(y.tolist())) < 2:
        return {"error": "Histórico sem variação de decisão (tudo aprovado ou reprovado)."}

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    model = LogisticRegression(max_iter=1000)
    model.fit(X_tr, y_tr)

    accuracy = float(accuracy_score(y_te, model.predict(X_te)))
    try:
        auc = float(roc_auc_score(y_te, model.predict_proba(X_te)[:, 1]))
    except ValueError:
        auc = None

    # Coeficientes -> importância (parte positiva) -> pesos normalizados (soma 1).
    coefs = model.coef_[0]
    importance = np.clip(coefs, 0, None)
    if importance.sum() == 0:
        importance = np.abs(coefs)
    weights = importance / importance.sum()

    criterion_weights = {c["id"]: float(weights[j]) for j, c in enumerate(criteria)}

    dimension_weights: dict[str, float] = {}
    for j, c in enumerate(criteria):
        dimension_weights[c["dimension"]] = dimension_weights.get(c["dimension"], 0.0) + float(weights[j])

    return {
        "criterionWeights": criterion_weights,
        "dimensionWeights": dimension_weights,
        "metrics": {
            "accuracy": round(accuracy, 3),
            "auc": round(auc, 3) if auc is not None else None,
            "samples": len(decisions),
            "trainedOn": len(X_tr),
        },
    }
