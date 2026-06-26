"""Schemas Pydantic — espelham os tipos de src/domain/types.ts (camelCase)."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class Camel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


# --- Auth / Users ----------------------------------------------------------

class LoginIn(Camel):
    email: str


class UserOut(Camel):
    id: str
    name: str
    email: str
    role: str


class UserCreate(Camel):
    name: str
    email: str
    role: str = "avaliador"


class UserUpdate(Camel):
    name: str | None = None
    email: str | None = None
    role: str | None = None


# --- Criteria --------------------------------------------------------------

class CriterionOut(Camel):
    id: str
    name: str
    dimension: str
    direction: str
    weight: float
    max: int


class CriterionCreate(Camel):
    name: str
    dimension: str
    direction: str = "benefit"
    max: int = 9
    weight: float = 0.0


class CriterionUpdate(Camel):
    name: str | None = None
    dimension: str | None = None
    direction: str | None = None
    max: int | None = None
    weight: float | None = None


# --- Projects --------------------------------------------------------------

class ProjectOut(Camel):
    id: str
    name: str
    description: str
    team: str
    sector: str
    stage: str
    scores: dict[str, float]
    created_at: date


class ProjectCreate(Camel):
    name: str
    description: str = ""
    team: str = ""
    sector: str = ""
    stage: str = "mvp"
    scores: dict[str, float] = {}


class ProjectUpdate(Camel):
    name: str | None = None
    description: str | None = None
    team: str | None = None
    sector: str | None = None
    stage: str | None = None
    scores: dict[str, float] | None = None


# --- Ranking / Evaluations -------------------------------------------------

class RankingIn(Camel):
    weights: dict[str, float] | None = None


class EvaluationCreate(Camel):
    evaluator_id: str
    evaluator_name: str = ""
    dimension_weights: dict[str, float]
    consistency_ratio: float
    consistent: bool
    ranking: list[dict]


class EvaluationOut(Camel):
    id: str
    evaluator_id: str
    evaluator_name: str
    created_at: datetime
    dimension_weights: dict[str, float]
    consistency_ratio: float
    consistent: bool
    ranking: list[dict]


# --- Usability feedback ----------------------------------------------------

class UsabilityFeedbackCreate(Camel):
    user_id: str = "anon"
    user_name: str = "Anônimo"
    page: str
    rating: int
    comment: str


class UsabilityFeedbackOut(Camel):
    id: str
    user_id: str
    user_name: str
    page: str
    rating: int
    comment: str
    created_at: datetime
