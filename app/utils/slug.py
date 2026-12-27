import re


def slugify(value: str) -> str:
    text = re.sub(r"[^a-z0-9]+", "-", (value or "").lower().strip())
    return text.strip("-") or "item"
