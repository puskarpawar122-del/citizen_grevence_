import re
from collections import Counter
from math import sqrt

DEVANAGARI = re.compile(r"[\u0900-\u097F]")
TOKEN_RE = re.compile(r"[a-zA-Z]+|[\u0900-\u097F]+")

def detect_language(text: str) -> str:
    return "hi" if DEVANAGARI.search(text or "") else "en"

def normalize(text: str) -> str:
    return " ".join(TOKEN_RE.findall((text or "").lower()))

def tokens(text: str) -> Counter:
    # Deliberately transparent lexical baseline; production requires evaluated multilingual embeddings.
    return Counter(normalize(text).split())

def similarity(a: str, b: str) -> float:
    va, vb = tokens(a), tokens(b)
    if not va or not vb:
        return 0.0
    common = set(va) & set(vb)
    dot = sum(va[t] * vb[t] for t in common)
    na = sqrt(sum(v*v for v in va.values()))
    nb = sqrt(sum(v*v for v in vb.values()))
    return min(1.0, dot / (na * nb)) if na and nb else 0.0
