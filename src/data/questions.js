export const QUESTIONS = [
  {
    id: 100,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: 'What is Python?',
    slug: 'what-is-python',
    simple_explanation:
      'Python is a high-level, interpreted, object-oriented programming language known for its simple and readable syntax.',
    code_examples: '',
    code_language: 'python',
    difficulty: 'beginner',
    display_order: 1,
    is_published: true,
    tags: ['basics', 'python'],
  },
  {
    id: 1001,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: "What are Python's key features?",
    slug: 'python-key-features',
    simple_explanation:
      '- Easy to learn and use\n- Interpreted language\n- Dynamically typed\n- Object-oriented\n- Large standard library\n- Cross-platform support',
    code_examples: '',
    code_language: 'python',
    difficulty: 'beginner',
    display_order: 2,
    is_published: true,
    tags: ['features', 'basics'],
  },
  {
    id: 101,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: 'How does Python manage memory (Reference Counting vs. Cyclic GC)?',
    slug: 'python-memory-management-gc',
    simple_explanation:
      '- Reference counting frees objects immediately when references drop to 0.\n- Generational cyclic garbage collector (gc) cleans up circular references.\n- Small integers and interned strings are cached by CPython.',
    code_examples: `import gc, sys

a = []
print("Ref count:", sys.getrefcount(a))  # 2
gc.collect()`,
    code_language: 'python',
    difficulty: 'intermediate',
    display_order: 3,
    is_published: true,
    tags: ['memory', 'cpython', 'garbage-collection'],
  },
  {
    id: 102,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: 'Explain Python decorators and how functools.wraps preserves metadata.',
    slug: 'python-decorators-functools-wraps',
    simple_explanation:
      '- A decorator wraps a function to extend its behavior without modifying its source.\n- @functools.wraps copies __name__, __doc__, and __wrapped__ from the original function.',
    code_examples: `import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"Calling {func.__name__}")
        return func(*args, **kwargs)
    return wrapper`,
    code_language: 'python',
    difficulty: 'beginner',
    display_order: 4,
    is_published: true,
    tags: ['decorators', 'functions'],
  },
  {
    id: 201,
    technology_id: 2,
    technology_slug: 'javascript',
    technology_name: 'JavaScript',
    title: 'How does the JavaScript Event Loop prioritize Microtasks vs. Macrotasks?',
    slug: 'js-event-loop-microtasks-macrotasks',
    simple_explanation:
      '- After the synchronous call stack clears, the Event Loop drains all Microtasks (Promise .then/.catch, queueMicrotask).\n- Only after the microtask queue is empty does it pick the next Macrotask (setTimeout, setInterval, I/O).',
    code_examples: `console.log("1: sync");
setTimeout(() => console.log("2: macrotask"), 0);
Promise.resolve().then(() => console.log("3: microtask"));
console.log("4: sync");
// Output: 1, 4, 3, 2`,
    code_language: 'javascript',
    difficulty: 'intermediate',
    display_order: 1,
    is_published: true,
    tags: ['event-loop', 'promises', 'async'],
  },
  {
    id: 301,
    technology_id: 3,
    technology_slug: 'react-js',
    technology_name: 'React.js',
    title: 'Why are keys critical in React lists?',
    slug: 'react-list-keys-reconciliation',
    simple_explanation:
      '- Keys give React a stable identity for each element across renders during reconciliation.\n- Avoid array index keys for dynamic lists because reordering breaks component state.',
    code_examples: `{items.map((item) => (
  <ItemRow key={item.id} item={item} />
))}`,
    code_language: 'javascript',
    difficulty: 'beginner',
    display_order: 1,
    is_published: true,
    tags: ['reconciliation', 'lists'],
  },
  {
    id: 401,
    technology_id: 4,
    technology_slug: 'fastapi',
    technology_name: 'FastAPI',
    title: 'How does FastAPI Dependency Injection (Depends) work?',
    slug: 'fastapi-dependency-injection',
    simple_explanation:
      '- Depends() declares shared request logic (DB sessions, auth checks, pagination).\n- Dependencies are resolved automatically and cached per request by default.',
    code_examples: `def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()`,
    code_language: 'python',
    difficulty: 'intermediate',
    display_order: 1,
    is_published: true,
    tags: ['depends', 'architecture'],
  },
  {
    id: 501,
    technology_id: 5,
    technology_slug: 'postgresql',
    technology_name: 'PostgreSQL',
    title: 'What is MVCC in PostgreSQL?',
    slug: 'postgresql-mvcc',
    simple_explanation:
      '- Multi-Version Concurrency Control lets readers and writers operate without blocking each other.\n- Each transaction sees a consistent snapshot of the database.',
    code_examples: '',
    code_language: 'sql',
    difficulty: 'intermediate',
    display_order: 1,
    is_published: true,
    tags: ['mvcc', 'transactions'],
  },
  {
    id: 601,
    technology_id: 6,
    technology_slug: 'system-design',
    technology_name: 'System Design',
    title: 'When should you use Cache-Aside vs. Write-Through caching?',
    slug: 'cache-aside-vs-write-through',
    simple_explanation:
      '- Cache-Aside: Application reads cache first; on miss, loads from DB and populates cache.\n- Write-Through: Writes go to cache and DB synchronously, keeping cache always fresh.',
    code_examples: '',
    code_language: 'bash',
    difficulty: 'intermediate',
    display_order: 1,
    is_published: true,
    tags: ['caching', 'scalability'],
  },
];
