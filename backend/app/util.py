import uuid

from app.db.models import Criterion, Project


def new_id(prefix: str) -> str:
    return f"{prefix}{uuid.uuid4().hex[:10]}"


def criterion_to_dict(c: Criterion) -> dict:
    return {
        "id": c.id,
        "dimension": c.dimension,
        "direction": c.direction,
        "max": c.max,
        "weight": c.weight,
    }


def project_to_dict(p: Project) -> dict:
    return {"id": p.id, "name": p.name, "scores": p.scores or {}}
