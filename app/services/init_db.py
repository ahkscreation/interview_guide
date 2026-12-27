"""Initialize admin user from environment variables and seed initial learning content."""
from sqlalchemy import select

from app.core.config import get_settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.admin import Admin
from app.models.note import Note
from app.models.question import Question
from app.models.technology import Technology


SEED_TECHNOLOGIES = [
    {
        "name": "Python",
        "slug": "python",
        "short_description": "Core language internals, memory model, decorators, async I/O, and Pythonic patterns.",
        "description": "Master Python from fundamentals to advanced internals.",
        "icon": "Code2",
        "difficulty_range": "Beginner to Advanced",
        "display_order": 1,
        "is_popular": True,
    },
    {
        "name": "JavaScript",
        "slug": "javascript",
        "short_description": "Event loop, closures, prototypes, promises, async/await, and V8 mechanics.",
        "description": "Deep dive into JavaScript runtime behavior and ES6+ features.",
        "icon": "Braces",
        "difficulty_range": "Beginner to Advanced",
        "display_order": 2,
        "is_popular": True,
    },
    {
        "name": "React.js",
        "slug": "react-js",
        "short_description": "Reconciliation, hooks lifecycle, state architecture, and rendering performance.",
        "description": "Prepare for frontend architecture rounds with practical React patterns.",
        "icon": "Atom",
        "difficulty_range": "Beginner to Advanced",
        "display_order": 3,
        "is_popular": True,
    },
    {
        "name": "FastAPI",
        "slug": "fastapi",
        "short_description": "ASGI, Pydantic validation, dependency injection, async endpoints, and JWT security.",
        "description": "Production-grade API design patterns and performance tuning with FastAPI.",
        "icon": "Zap",
        "difficulty_range": "Intermediate to Advanced",
        "display_order": 4,
        "is_popular": True,
    },
    {
        "name": "PostgreSQL",
        "slug": "postgresql",
        "short_description": "B-Tree & GIN indexes, MVCC, query plans, transactions, and isolation levels.",
        "description": "Relational database mastery covering indexing, locking, and query optimization.",
        "icon": "Database",
        "difficulty_range": "Beginner to Advanced",
        "display_order": 5,
        "is_popular": False,
    },
    {
        "name": "System Design",
        "slug": "system-design",
        "short_description": "Caching, load balancing, sharding, rate limiting, and distributed reliability.",
        "description": "Architectural blueprints for scalable systems and trade-off analysis.",
        "icon": "Network",
        "difficulty_range": "Intermediate to Advanced",
        "display_order": 6,
        "is_popular": True,
    },
]

SEED_QUESTIONS = [
    {
        "tech_slug": "python",
        "title": "What is Python?",
        "slug": "what-is-python",
        "simple_explanation": (
            "Python is a high-level, interpreted, object-oriented programming language "
            "known for its simple and readable syntax."
        ),
        "difficulty": "beginner",
        "display_order": 1,
    },
    {
        "tech_slug": "python",
        "title": "What are Python's key features?",
        "slug": "python-key-features",
        "simple_explanation": (
            "- Easy to learn and use\n"
            "- Interpreted language\n"
            "- Dynamically typed\n"
            "- Object-oriented\n"
            "- Large standard library\n"
            "- Cross-platform support"
        ),
        "difficulty": "beginner",
        "display_order": 2,
    },
    {
        "tech_slug": "python",
        "title": "How does Python manage memory (Reference Counting vs. Cyclic GC)?",
        "slug": "python-memory-management-gc",
        "simple_explanation": (
            "- Reference counting frees objects immediately when references drop to 0.\n"
            "- Generational cyclic garbage collector (gc) cleans up circular references.\n"
            "- Small integers and interned strings are cached by CPython."
        ),
        "code_examples": "import gc, sys\na = []\nprint(sys.getrefcount(a))  # 2\ngc.collect()",
        "code_language": "python",
        "difficulty": "intermediate",
        "display_order": 3,
    },
    {
        "tech_slug": "javascript",
        "title": "How does the JavaScript Event Loop prioritize Microtasks vs. Macrotasks?",
        "slug": "js-event-loop-microtasks-macrotasks",
        "simple_explanation": (
            "After the synchronous call stack clears, the Event Loop drains all "
            "Microtasks (Promise callbacks) before running the next Macrotask (setTimeout)."
        ),
        "code_examples": "Promise.resolve().then(() => console.log('micro'));\nsetTimeout(() => console.log('macro'), 0);",
        "code_language": "javascript",
        "difficulty": "intermediate",
        "display_order": 1,
    },
    {
        "tech_slug": "react-js",
        "title": "Why are keys critical in React lists?",
        "slug": "react-list-keys-reconciliation",
        "simple_explanation": (
            "- Keys give React a stable identity for each element across renders.\n"
            "- Avoid array index keys for dynamic lists because reordering breaks component state."
        ),
        "code_examples": "{items.map((item) => (\n  <ItemRow key={item.id} item={item} />\n))}",
        "code_language": "javascript",
        "difficulty": "beginner",
        "display_order": 1,
    },
    {
        "tech_slug": "fastapi",
        "title": "How does FastAPI Dependency Injection (Depends) work?",
        "slug": "fastapi-dependency-injection",
        "simple_explanation": (
            "- Depends() declares shared request logic (DB sessions, auth checks, pagination).\n"
            "- Dependencies are resolved automatically and cached per request by default."
        ),
        "code_examples": "def get_db():\n    db = SessionLocal()\n    try:\n        yield db\n    finally:\n        db.close()",
        "code_language": "python",
        "difficulty": "intermediate",
        "display_order": 1,
    },
    {
        "tech_slug": "postgresql",
        "title": "What is MVCC in PostgreSQL?",
        "slug": "postgresql-mvcc",
        "simple_explanation": (
            "- Multi-Version Concurrency Control lets readers and writers operate without blocking each other.\n"
            "- Each transaction sees a consistent snapshot of the database."
        ),
        "difficulty": "intermediate",
        "display_order": 1,
    },
    {
        "tech_slug": "system-design",
        "title": "When should you use Cache-Aside vs. Write-Through caching?",
        "slug": "cache-aside-vs-write-through",
        "simple_explanation": (
            "- Cache-Aside: Application reads cache first; on miss, loads from DB and populates cache.\n"
            "- Write-Through: Writes go to cache and DB synchronously, keeping cache always fresh."
        ),
        "difficulty": "intermediate",
        "display_order": 1,
    },
]

SEED_NOTES = [
    {
        "tech_slug": "python",
        "title": "Python Data Structures: Lists, Tuples, Sets, and Dictionaries",
        "slug": "python-data-structures",
        "summary": "Time complexities and mutability rules for built-in collections.",
        "content": (
            "## Overview\n\n"
            "- `list`: Mutable, ordered, O(n) lookup.\n"
            "- `tuple`: Immutable, ordered, hashable if elements are hashable.\n"
            "- `set`: Mutable, unordered, O(1) average membership check.\n"
            "- `dict`: Mutable, insertion-ordered, O(1) average key lookup."
        ),
        "code_snippet": "allowed = {'admin', 'editor'}\nprint('admin' in allowed)",
        "code_language": "python",
        "reading_time_minutes": 5,
        "display_order": 1,
    },
    {
        "tech_slug": "javascript",
        "title": "Closures and Lexical Scope Explained",
        "slug": "js-closures-lexical-scope",
        "summary": "How inner functions retain access to outer variables after the outer function returns.",
        "content": (
            "## What is a Closure?\n\n"
            "- A closure is created when a function remembers its lexical scope.\n"
            "- Common uses: data privacy, function factories, debouncing."
        ),
        "code_snippet": "function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}",
        "code_language": "javascript",
        "reading_time_minutes": 4,
        "display_order": 1,
    },
]


def ensure_admin_from_env() -> None:
    settings = get_settings()
    if not settings.ADMIN_EMAIL or not settings.ADMIN_PASSWORD:
        print("ADMIN_EMAIL / ADMIN_PASSWORD not set; skipping admin creation.")
        return

    with SessionLocal() as db:
        existing = db.scalar(select(Admin).where(Admin.email == settings.ADMIN_EMAIL))
        if existing:
            print(f"Admin '{settings.ADMIN_EMAIL}' already exists.")
            return

        admin = Admin(
            email=settings.ADMIN_EMAIL,
            password_hash=hash_password(settings.ADMIN_PASSWORD),
            full_name="Platform Admin",
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"Created initial admin account: {settings.ADMIN_EMAIL}")


def seed_initial_content() -> None:
    with SessionLocal() as db:
        tech_map: dict[str, Technology] = {}
        for item in SEED_TECHNOLOGIES:
            tech = db.scalar(select(Technology).where(Technology.slug == item["slug"]))
            if not tech:
                tech = Technology(**item, is_published=True)
                db.add(tech)
                db.flush()
            tech_map[item["slug"]] = tech

        for q_item in SEED_QUESTIONS:
            tech = tech_map[q_item["tech_slug"]]
            exists = db.scalar(
                select(Question).where(
                    Question.technology_id == tech.id, Question.slug == q_item["slug"]
                )
            )
            if not exists:
                data = {k: v for k, v in q_item.items() if k != "tech_slug"}
                db.add(Question(technology_id=tech.id, is_published=True, **data))

        for n_item in SEED_NOTES:
            tech = tech_map[n_item["tech_slug"]]
            exists = db.scalar(
                select(Note).where(Note.technology_id == tech.id, Note.slug == n_item["slug"])
            )
            if not exists:
                data = {k: v for k, v in n_item.items() if k != "tech_slug"}
                db.add(Note(technology_id=tech.id, is_published=True, **data))

        db.commit()
        print("SQL Server seed complete.")


if __name__ == "__main__":
    ensure_admin_from_env()
    seed_initial_content()
