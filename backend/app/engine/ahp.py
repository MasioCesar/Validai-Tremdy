"""AHP — Analytic Hierarchy Process.

Calcula o vetor de prioridades (pesos) a partir de uma matriz de comparação
par-a-par na escala de Saaty, e a Razão de Consistência (CR). Porte fiel da
implementação em src/lib/mcdm.ts.
"""

import numpy as np

# Índice Randômico de Saaty por ordem da matriz (n).
RANDOM_INDEX = {1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45}


def ahp(matrix: list[list[float]]) -> dict:
    a = np.array(matrix, dtype=float)
    n = a.shape[0]
    if n == 0:
        return {"weights": [], "consistencyRatio": 0.0, "consistent": True}

    # Soma das colunas (evita divisão por zero).
    col_sums = a.sum(axis=0)
    col_sums[col_sums == 0] = 1.0

    # Matriz normalizada -> média das linhas = pesos (aproximação do autovetor).
    norm = a / col_sums
    weights = norm.mean(axis=1)

    # Consistência: lambda_max via (A·w)_i / w_i.
    aw = a @ weights
    lambdas = np.divide(aw, weights, out=np.zeros_like(aw), where=weights != 0)
    lambda_max = float(lambdas.mean())

    ci = (lambda_max - n) / (n - 1) if n > 1 else 0.0
    ri = RANDOM_INDEX.get(n, 1.49)
    cr = 0.0 if ri == 0 else ci / ri

    return {
        "weights": weights.tolist(),
        "consistencyRatio": float(cr),
        "consistent": cr < 0.1,
    }


def neutral_matrix(n: int) -> list[list[float]]:
    """Matriz neutra (todas as dimensões 'igualmente importantes')."""
    return np.ones((n, n)).tolist()
