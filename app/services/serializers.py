from app.models.note import Note
from app.models.question import Question
from app.models.technology import Technology
from app.schemas.note import NoteOut
from app.schemas.question import QuestionOut
from app.schemas.technology import TechnologyDetailOut, TechnologyOut


def serialize_technology(tech: Technology, q_count: int = 0, n_count: int = 0) -> TechnologyOut:
    return TechnologyOut(
        id=tech.id,
        name=tech.name,
        slug=tech.slug,
        short_description=tech.short_description,
        description=tech.description,
        icon=tech.icon,
        difficulty_range=tech.difficulty_range,
        display_order=tech.display_order,
        is_published=tech.is_published,
        is_popular=tech.is_popular,
        question_count=q_count,
        note_count=n_count,
        created_at=tech.created_at,
    )


def serialize_technology_detail(
    tech: Technology, q_count: int = 0, n_count: int = 0
) -> TechnologyDetailOut:
    return TechnologyDetailOut(**serialize_technology(tech, q_count, n_count).model_dump())


def serialize_question(q: Question) -> QuestionOut:
    return QuestionOut(
        id=q.id,
        technology_id=q.technology_id,
        technology_name=q.technology.name if q.technology else "",
        technology_slug=q.technology.slug if q.technology else "",
        title=q.title,
        slug=q.slug,
        simple_explanation=q.simple_explanation,
        code_examples=q.code_examples,
        code_language=q.code_language,
        difficulty=q.difficulty,
        display_order=q.display_order,
        is_published=q.is_published,
        tags=[t.name for t in q.tags],
        created_at=q.created_at,
    )


def serialize_note(n: Note) -> NoteOut:
    return NoteOut(
        id=n.id,
        technology_id=n.technology_id,
        technology_name=n.technology.name if n.technology else "",
        technology_slug=n.technology.slug if n.technology else "",
        title=n.title,
        slug=n.slug,
        summary=n.summary,
        content=n.content,
        code_snippet=n.code_snippet,
        code_language=n.code_language,
        reading_time_minutes=n.reading_time_minutes,
        display_order=n.display_order,
        is_published=n.is_published,
        created_at=n.created_at,
    )
