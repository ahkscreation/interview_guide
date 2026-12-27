from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_admin, get_db
from app.models.admin import Admin
from app.models.note import Note
from app.models.question import Question
from app.models.technology import Technology
from app.schemas.technology import (
    TechnologyCreate,
    TechnologyDetailOut,
    TechnologyOut,
    TechnologyUpdate,
)
from app.services.serializers import serialize_technology, serialize_technology_detail
from app.utils.slug import slugify

router = APIRouter(tags=["Technologies"])


def _tech_counts(db: Session, published_only: bool = True) -> tuple[dict[int, int], dict[int, int]]:
    q_stmt = select(Question.technology_id, func.count(Question.id)).group_by(Question.technology_id)
    n_stmt = select(Note.technology_id, func.count(Note.id)).group_by(Note.technology_id)
    if published_only:
        q_stmt = q_stmt.where(Question.is_published == True)
        n_stmt = n_stmt.where(Note.is_published == True)
    q_counts = dict(db.execute(q_stmt).all())
    n_counts = dict(db.execute(n_stmt).all())
    return q_counts, n_counts


@router.get("/technologies", response_model=list[TechnologyOut])
def list_public_technologies(
    search: str | None = Query(default=None),
    popular: bool | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(Technology).where(Technology.is_published == True)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(Technology.name.ilike(pattern), Technology.short_description.ilike(pattern))
        )
    if popular is not None:
        stmt = stmt.where(Technology.is_popular == popular)

    techs = db.scalars(stmt.order_by(Technology.display_order, Technology.id)).all()
    q_counts, n_counts = _tech_counts(db, published_only=True)
    return [serialize_technology(t, q_counts.get(t.id, 0), n_counts.get(t.id, 0)) for t in techs]


@router.get("/technologies/{slug}", response_model=TechnologyDetailOut)
def get_public_technology(slug: str, db: Session = Depends(get_db)):
    tech = db.scalar(
        select(Technology).where(Technology.slug == slug, Technology.is_published == True)
    )
    if not tech:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")
    q_counts, n_counts = _tech_counts(db, published_only=True)
    return serialize_technology_detail(tech, q_counts.get(tech.id, 0), n_counts.get(tech.id, 0))


@router.get("/admin/technologies", response_model=list[TechnologyOut])
def list_admin_technologies(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    techs = db.scalars(select(Technology).order_by(Technology.display_order, Technology.id)).all()
    q_counts, n_counts = _tech_counts(db, published_only=False)
    return [serialize_technology(t, q_counts.get(t.id, 0), n_counts.get(t.id, 0)) for t in techs]


@router.post("/admin/technologies", response_model=TechnologyOut, status_code=status.HTTP_201_CREATED)
def create_technology(
    payload: TechnologyCreate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    slug = payload.slug or slugify(payload.name)
    exists = db.scalar(
        select(Technology).where(or_(Technology.name == payload.name, Technology.slug == slug))
    )
    if exists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Technology with this name or slug already exists",
        )
    data = payload.model_dump()
    data["slug"] = slug
    tech = Technology(**data)
    db.add(tech)
    db.commit()
    db.refresh(tech)
    return serialize_technology(tech, 0, 0)


@router.put("/admin/technologies/{tech_id}", response_model=TechnologyOut)
def update_technology(
    tech_id: int,
    payload: TechnologyUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    tech = db.get(Technology, tech_id)
    if not tech:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")

    updates = payload.model_dump(exclude_unset=True)
    if "slug" in updates and not updates["slug"] and "name" in updates:
        updates["slug"] = slugify(updates["name"])
    for key, value in updates.items():
        setattr(tech, key, value)
    db.commit()
    db.refresh(tech)
    q_counts, n_counts = _tech_counts(db, published_only=False)
    return serialize_technology(tech, q_counts.get(tech.id, 0), n_counts.get(tech.id, 0))


@router.delete("/admin/technologies/{tech_id}", status_code=status.HTTP_200_OK)
def delete_technology(
    tech_id: int,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    tech = db.get(Technology, tech_id)
    if not tech:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")
    db.delete(tech)
    db.commit()
    return {"ok": True, "id": tech_id}
