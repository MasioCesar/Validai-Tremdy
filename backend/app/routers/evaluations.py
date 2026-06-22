from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import Evaluation
from app.schemas import EvaluationCreate, EvaluationOut
from app.util import new_id

router = APIRouter(prefix="/evaluations", tags=["evaluations"])


@router.get("", response_model=list[EvaluationOut])
def list_evaluations(db: Session = Depends(get_db)):
    return db.scalars(select(Evaluation).order_by(Evaluation.created_at.desc())).all()


@router.post("", response_model=EvaluationOut, status_code=201)
def create_evaluation(body: EvaluationCreate, db: Session = Depends(get_db)):
    e = Evaluation(
        id=new_id("e"),
        evaluator_id=body.evaluator_id,
        evaluator_name=body.evaluator_name,
        dimension_weights=body.dimension_weights,
        consistency_ratio=body.consistency_ratio,
        consistent=body.consistent,
        ranking=body.ranking,
    )
    db.add(e)
    db.commit()
    db.refresh(e)
    return e
