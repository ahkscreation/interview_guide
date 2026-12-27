from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import get_current_admin, get_db
from app.models.admin import Admin
from app.models.note import Note
from app.models.question import Question
from app.models.technology import Technology
from app.services.serializers import serialize_note, serialize_question, serialize_technology

router = APIRouter(tags=["Dashboard & Search"])


@router.get("/search")
def global_search(
    q: str = Query(..., min_length=1, max_length=120),
    limit: int = Query(default=10, ge=1, le=30),
    db: Session = Depends(get_db),
):
    pattern = f"%{q.strip()}%"

    techs = db.scalars(
        select(Technology)
        .where(
            Technology.is_published == True,
            or_(Technology.name.ilike(pattern), Technology.short_description.ilike(pattern)),
        )
        .order_by(Technology.display_order)
        .limit(limit)
    ).all()

    questions = (
        db.scalars(
            select(Question)
            .join(Technology)
            .options(joinedload(Question.technology), joinedload(Question.tags))
            .where(
                Question.is_published == True,
                Technology.is_published == True,
                or_(Question.title.ilike(pattern), Question.simple_explanation.ilike(pattern)),
            )
            .order_by(Question.display_order)
            .limit(limit)
        )
        .unique()
        .all()
    )

    notes = db.scalars(
        select(Note)
        .join(Technology)
        .options(joinedload(Note.technology))
        .where(
            Note.is_published == True,
            Technology.is_published == True,
            or_(Note.title.ilike(pattern), Note.summary.ilike(pattern)),
        )
        .order_by(Note.display_order)
        .limit(limit)
    ).all()

    return {
        "technologies": [serialize_technology(t) for t in techs],
        "questions": [serialize_question(item) for item in questions],
        "notes": [serialize_note(n) for n in notes],
    }


@router.get("/admin/stats")
def admin_stats(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    total_tech = db.scalar(select(func.count(Technology.id))) or 0
    total_questions = db.scalar(select(func.count(Question.id))) or 0
    total_notes = db.scalar(select(func.count(Note.id))) or 0

    recent_q = (
        db.scalars(
            select(Question)
            .options(joinedload(Question.technology), joinedload(Question.tags))
            .order_by(Question.created_at.desc())
            .limit(5)
        )
        .unique()
        .all()
    )

    return {
        "total_technologies": total_tech,
        "total_questions": total_questions,
        "total_notes": total_notes,
        "recent_questions": [serialize_question(q) for q in recent_q],
    }
