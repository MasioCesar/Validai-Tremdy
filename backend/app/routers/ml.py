from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import Criterion, HistoricalDecision
from app.engine.topsis import DIMENSIONS
from app.ml.calibration import calibrate
from app.ml.synthetic import HIDDEN_DIMENSION_WEIGHTS
from app.util import criterion_to_dict

router = APIRouter(prefix="/ml", tags=["ml"])


@router.post("/calibrate")
def calibrate_weights(db: Session = Depends(get_db)) -> dict:
    decisions = db.scalars(select(HistoricalDecision)).all()
    criteria = db.scalars(select(Criterion)).all()

    result = calibrate(
        [{"scores": d.scores, "approved": d.approved} for d in decisions],
        [criterion_to_dict(c) for c in criteria],
    )
    if "error" in result:
        return result

    # Validação (Atividade 5): como o dataset é sintético, conhecemos a verdade
    # e medimos o quanto o ML a recuperou.
    dim_w = result["dimensionWeights"]
    err = sum(abs(dim_w.get(d, 0.0) - HIDDEN_DIMENSION_WEIGHTS[d]) for d in DIMENSIONS) / len(DIMENSIONS)
    result["hiddenDimensionWeights"] = HIDDEN_DIMENSION_WEIGHTS
    result["recoveryError"] = round(err, 3)
    return result
