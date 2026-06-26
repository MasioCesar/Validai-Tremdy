import pytest

from app.engine.ahp import ahp
from app.engine.topsis import (
    DEFAULT_DIMENSION_WEIGHTS,
    apply_dimension_weights,
    topsis,
)
from app.ml.calibration import calibrate
from app.ml.synthetic import HIDDEN_DIMENSION_WEIGHTS, generate
from app.seed import CRITERIA, PROJECTS


def test_ahp_known_consistency_ratio():
    matrix = [
        [1, 3, 5],
        [1 / 3, 1, 2],
        [1 / 5, 1 / 2, 1],
    ]

    result = ahp(matrix)

    assert result["consistent"] is True
    assert sum(result["weights"]) == pytest.approx(1.0)
    assert result["weights"] == pytest.approx(
        [0.6479468599, 0.2298711755, 0.1221819646],
    )
    assert result["consistencyRatio"] == pytest.approx(0.0031867826)


def test_topsis_expected_ranking_from_seed_data():
    weighted_criteria = apply_dimension_weights(CRITERIA, DEFAULT_DIMENSION_WEIGHTS)

    ranking = topsis(PROJECTS, weighted_criteria)

    assert [item["projectId"] for item in ranking] == ["p2", "p4", "p1", "p3"]
    assert [item["rank"] for item in ranking] == [1, 2, 3, 4]
    assert [item["closeness"] for item in ranking] == pytest.approx(
        [0.575367, 0.552873, 0.551337, 0.363741],
        abs=1e-6,
    )


def test_weight_recovery_stays_close_to_hidden_dimension_weights():
    decisions = generate(n=150, seed=42, noise_sd=0.06)

    result = calibrate(decisions, CRITERIA)

    assert "error" not in result
    recovered = result["dimensionWeights"]
    recovery_error = sum(
        abs(recovered[dimension] - expected)
        for dimension, expected in HIDDEN_DIMENSION_WEIGHTS.items()
    ) / len(HIDDEN_DIMENSION_WEIGHTS)

    assert sum(recovered.values()) == pytest.approx(1.0)
    assert recovery_error < 0.05
