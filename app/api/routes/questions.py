from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import get_current_admin, get_db
from app.models.admin import Admin
from app.models.question import Question, Tag
from app.models.technology import Technology
from app.schemas.question import (
    PaginatedQuestionsOut,
    QuestionCreate,
    QuestionOut,
    QuestionUpdate,
)
from app.services.serializers import serialize_question
from app.utils.slug import slugify

router = APIRouter(tags=["Questions"])


def _resolve_tags(db: Session, tag_names: list[str]) -> list[Tag]:
    resolved: list[Tag] = []
    for raw in tag_names:
        name = raw.strip().lower()
        if not name:
            continue
        slug = slugify(name)
        tag = db.scalar(select(Tag).where(Tag.slug == slug))
        if not tag:
            tag = Tag(name=name, slug=slug)
            db.add(tag)
            db.flush()
        resolved.append(tag)
    return resolved


@router.get("/technologies/{slug}/questions", response_model=PaginatedQuestionsOut)
def list_public_questions(
    slug: str,
    difficulty: str | None = Query(default=None),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    tech = db.scalar(
        select(Technology).where(Technology.slug == slug, Technology.is_published == True)
    )
    if not tech:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")

    base_stmt = select(Question).where(
        Question.technology_id == tech.id,
        Question.is_published == True,
    )
    if difficulty and difficulty != "all":
        base_stmt = base_stmt.where(Question.difficulty == difficulty)
    if search:
        pattern = f"%{search.strip()}%"
        base_stmt = base_stmt.where(
            or_(Question.title.ilike(pattern), Question.simple_explanation.ilike(pattern))
        )

    total = db.scalar(select(func.count()).select_from(base_stmt.subquery())) or 0
    items = (
        db.scalars(
            base_stmt.options(joinedload(Question.technology), joinedload(Question.tags))
            .order_by(Question.display_order, Question.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        .unique()
        .all()
    )

    return PaginatedQuestionsOut(
        items=[serialize_question(q) for q in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/admin/questions", response_model=PaginatedQuestionsOut)
def list_admin_questions(
    technology_id: int | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    base_stmt = select(Question)
    if technology_id is not None:
        base_stmt = base_stmt.where(Question.technology_id == technology_id)

    total = db.scalar(select(func.count()).select_from(base_stmt.subquery())) or 0
    items = (
        db.scalars(
            base_stmt.options(joinedload(Question.technology), joinedload(Question.tags))
            .order_by(Question.technology_id, Question.display_order, Question.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        .unique()
        .all()
    )

    return PaginatedQuestionsOut(
        items=[serialize_question(q) for q in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/admin/questions", response_model=QuestionOut, status_code=status.HTTP_201_CREATED)
def create_question(
    payload: QuestionCreate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if not db.get(Technology, payload.technology_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")

    data = payload.model_dump(exclude={"tags"})
    data["slug"] = payload.slug or slugify(payload.title)
    question = Question(**data)
    question.tags = _resolve_tags(db, payload.tags)
    db.add(question)
    db.commit()
    db.refresh(question)
    loaded = db.scalar(
        select(Question)
        .options(joinedload(Question.technology), joinedload(Question.tags))
        .where(Question.id == question.id)
    )
    return serialize_question(loaded)


@router.put("/admin/questions/{question_id}", response_model=QuestionOut)
def update_question(
    question_id: int,
    payload: QuestionUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    question = db.get(Question, question_id)
    if not question:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")

    updates = payload.model_dump(exclude_unset=True, exclude={"tags"})
    for key, value in updates.items():
        setattr(question, key, value)
    if payload.tags is not None:
        question.tags = _resolve_tags(db, payload.tags)

    db.commit()
    loaded = db.scalar(
        select(Question)
        .options(joinedload(Question.technology), joinedload(Question.tags))
        .where(Question.id == question.id)
    )
    return serialize_question(loaded)


@router.delete("/admin/questions/{question_id}")
def delete_question(
    question_id: int,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    question = db.get(Question, question_id)
    if not question:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")
    db.delete(question)
    db.commit()
    return {"ok": True, "id": question_id}
