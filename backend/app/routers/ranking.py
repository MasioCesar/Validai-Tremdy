from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import Criterion, Project
from app.engine.topsis import DEFAULT_DIMENSION_WEIGHTS, apply_dimension_weights, topsis
from app.schemas import RankingIn
from app.util import criterion_to_dict, project_to_dict

router = APIRouter(prefix="/ranking", tags=["ranking"])


@router.post("")
def compute_ranking(body: RankingIn, db: Session = Depends(get_db)) -> list[dict]:
    criteria = db.scalars(select(Criterion)).all()
    projects = db.scalars(select(Project)).all()
    weights = body.weights or DEFAULT_DIMENSION_WEIGHTS
    weighted = apply_dimension_weights([criterion_to_dict(c) for c in criteria], weights)
    return topsis([project_to_dict(p) for p in projects], weighted)
