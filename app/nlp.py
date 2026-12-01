import re
from collections import Counter
from math import sqrt

DEVANAGARI = re.compile(r"[\u0900-\u097F]")
TOKEN_RE = re.compile(r"[a-zA-Z]+|[\u0900-\u097F]+")

# Small, transparent stopword list for the lexical prototype. This is not a
# substitute for language-specific stemming or a multilingual embedding model.
STOPWORDS = {
    "the", "is", "are", "a", "an", "and", "or", "to", "of", "in", "on",
    "for", "near", "at", "has", "have", "been", "की", "का", "के", "है",
    "हैं", "में", "से", "को", "पर", "और", "एक", "का", "की", "के",
}


def detect_language(text: str) -> str:
    return "hi" if DEVANAGARI.search(text or "") else "en"


def normalize(text: str) -> str:
    return " ".join(TOKEN_RE.findall((text or "").lower()))


def tokens(text: str) -> Counter:
    return Counter(token for token in normalize(text).split() if token not in STOPWORDS)


def similarity(a: str, b: str) -> float:
    """Cosine similarity over token counts; lexical baseline, not semantic AI."""
    va, vb = tokens(a), tokens(b)
    if not va or not vb:
        return 0.0
    common = set(va) & set(vb)
    dot = sum(va[t] * vb[t] for t in common)
    na = sqrt(sum(v * v for v in va.values()))
    nb = sqrt(sum(v * v for v in vb.values()))
    return min(1.0, dot / (na * nb)) if na and nb else 0.0


def explain_similarity(a: str, b: str) -> dict:
    """Return score plus visible lexical evidence and an uncalibrated band."""
    va, vb = tokens(a), tokens(b)
    score = similarity(a, b)
    shared = sorted(set(va) & set(vb), key=lambda term: (-min(va[term], vb[term]), term))
    if score >= 0.75:
        band = "high"
    elif score >= 0.50:
        band = "medium"
    else:
        band = "low"
    return {
        "similarity": round(score, 3),
        "matching_terms": shared[:12],
        "confidence_band": band,
        "confidence_is_calibrated": False,
        "method": "token_cosine_lexical_baseline",
    }
