from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import get_current_admin, get_db
from app.models.admin import Admin
from app.models.note import Note
from app.models.technology import Technology
from app.schemas.note import NoteCreate, NoteDetailOut, NoteOut, NoteSiblingOut, NoteUpdate
from app.services.serializers import serialize_note
from app.utils.slug import slugify

router = APIRouter(tags=["Notes"])


@router.get("/technologies/{slug}/notes", response_model=list[NoteOut])
def list_public_notes(
    slug: str,
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    tech = db.scalar(
        select(Technology).where(Technology.slug == slug, Technology.is_published == True)
    )
    if not tech:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")

    stmt = (
        select(Note)
        .options(joinedload(Note.technology))
        .where(Note.technology_id == tech.id, Note.is_published == True)
    )
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(or_(Note.title.ilike(pattern), Note.summary.ilike(pattern)))

    notes = db.scalars(stmt.order_by(Note.display_order, Note.id)).all()
    return [serialize_note(n) for n in notes]


@router.get("/notes/{note_id}", response_model=NoteDetailOut)
def get_public_note(note_id: int, db: Session = Depends(get_db)):
    note = db.scalar(
        select(Note)
        .join(Technology)
        .options(joinedload(Note.technology))
        .where(Note.id == note_id, Note.is_published == True, Technology.is_published == True)
    )
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    siblings = db.scalars(
        select(Note)
        .where(Note.technology_id == note.technology_id, Note.is_published == True)
        .order_by(Note.display_order, Note.id)
    ).all()
    idx = next((i for i, s in enumerate(siblings) if s.id == note.id), 0)
    prev_id = siblings[idx - 1].id if idx > 0 else None
    next_id = siblings[idx + 1].id if idx < len(siblings) - 1 else None

    return NoteDetailOut(
        **serialize_note(note).model_dump(),
        prev_id=prev_id,
        next_id=next_id,
        siblings=[NoteSiblingOut(id=s.id, title=s.title) for s in siblings],
    )


@router.get("/admin/notes", response_model=list[NoteOut])
def list_admin_notes(
    technology_id: int | None = Query(default=None),
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    stmt = select(Note).options(joinedload(Note.technology))
    if technology_id is not None:
        stmt = stmt.where(Note.technology_id == technology_id)
    notes = db.scalars(stmt.order_by(Note.technology_id, Note.display_order, Note.id)).all()
    return [serialize_note(n) for n in notes]


@router.post("/admin/notes", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(
    payload: NoteCreate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if not db.get(Technology, payload.technology_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Technology not found")

    data = payload.model_dump()
    data["slug"] = payload.slug or slugify(payload.title)
    note = Note(**data)
    db.add(note)
    db.commit()
    loaded = db.scalar(
        select(Note).options(joinedload(Note.technology)).where(Note.id == note.id)
    )
    return serialize_note(loaded)


@router.put("/admin/notes/{note_id}", response_model=NoteOut)
def update_note(
    note_id: int,
    payload: NoteUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(note, key, value)
    db.commit()
    loaded = db.scalar(
        select(Note).options(joinedload(Note.technology)).where(Note.id == note.id)
    )
    return serialize_note(loaded)


@router.delete("/admin/notes/{note_id}")
def delete_note(
    note_id: int,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"ok": True, "id": note_id}
