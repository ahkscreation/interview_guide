export const NOTES = [
  {
    id: 1,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: 'Python Data Structures: Lists, Tuples, Sets, and Dictionaries',
    slug: 'python-data-structures',
    summary: 'Time complexities, mutability rules, and practical selection guide for built-in collections.',
    reading_time_minutes: 6,
    display_order: 1,
    is_published: true,
    content: `## Overview of Built-in Collections

Choosing the right data structure is one of the fastest ways to improve algorithm time complexity in Python interviews.

### Comparison Table

| Type | Mutable | Ordered | Lookup | Common Use Case |
| :--- | :--- | :--- | :--- | :--- |
| \`list\` | Yes | Yes | O(n) | Dynamic arrays, stacks |
| \`tuple\` | No | Yes | O(n) | Fixed records, dict keys |
| \`set\` | Yes | No | O(1) avg | Deduplication, membership |
| \`dict\` | Yes | Insertion | O(1) avg | Key-value maps, frequency |

### Key Takeaways

- Use **sets** instead of lists for repeated \`x in collection\` membership checks.
- Since Python 3.7+, **dict** guarantees insertion order as part of the language specification.
- Tuples are only hashable (usable as dict keys) if all their elements are also hashable.`,
    code_snippet: `# O(1) membership lookup with a set
allowed_roles = {"admin", "editor", "reviewer"}
if user_role in allowed_roles:
    grant_access()`,
    code_language: 'python',
  },
  {
    id: 2,
    technology_id: 1,
    technology_slug: 'python',
    technology_name: 'Python',
    title: 'Generators & Iterators: Lazy Evaluation in Python',
    slug: 'python-generators-iterators',
    summary: 'How yield works under the hood and why generators save memory on large data streams.',
    reading_time_minutes: 5,
    display_order: 2,
    is_published: true,
    content: `## Why Generators Matter

A generator function uses \`yield\` instead of \`return\`. Instead of computing and storing an entire list in memory, it pauses execution and yields one item at a time on demand.

### Benefits
- **Constant Memory O(1)**: Process multi-gigabyte log files line by line.
- **Composability**: Chain generator expressions into clean data pipelines.
- **Exhaustion**: Remember that a generator can only be iterated once.`,
    code_snippet: `def read_large_file(path: str):
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            yield line.strip()

errors = (line for line in read_large_file("app.log") if "ERROR" in line)`,
    code_language: 'python',
  },
  {
    id: 3,
    technology_id: 2,
    technology_slug: 'javascript',
    technology_name: 'JavaScript',
    title: 'Closures and Lexical Scope Explained',
    slug: 'js-closures-lexical-scope',
    summary: 'Understanding how inner functions retain access to outer variables after the outer function returns.',
    reading_time_minutes: 4,
    display_order: 1,
    is_published: true,
    content: `## What is a Closure?

A closure is created when a function remembers and accesses its lexical scope even when executed outside that scope.

### Common Interview Applications
- **Data Privacy**: Emulating private state before \`#private\` class fields.
- **Function Factories**: Creating specialized functions like \`createMultiplier(3)\`.
- **Debouncing & Throttling**: Retaining timer IDs across event invocations.`,
    code_snippet: `function createCounter(initial = 0) {
  let count = initial;
  return {
    increment: () => ++count,
    get: () => count,
  };
}

const counter = createCounter(10);
console.log(counter.increment()); // 11`,
    code_language: 'javascript',
  },
];
