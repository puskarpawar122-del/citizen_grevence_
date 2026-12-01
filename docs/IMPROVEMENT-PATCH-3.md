# Improvement Patch 3 — Explainable Duplicate Screening

## Changes
- Duplicate screening now returns the shared lexical terms that contributed to a match.
- Each match includes a heuristic `confidence_band` (`high`, `medium`, `low`).
- The response identifies the method as `token_cosine_lexical_baseline` and explicitly says the band is not a calibrated probability.
- A small stopword filter reduces matches caused only by common function words.
- Every result continues to require human review; similarity must not automatically merge or reject complaints.
- Added NLP tests for evidence output and empty-text behavior.

## API response additions
`GET /analytics/duplicates` match objects now include:
- `matching_terms`
- `confidence_band`
- `confidence_is_calibrated` (always `false`)
- `method`

## Limitations
This remains a lexical token-cosine baseline. It does not understand paraphrases, spelling variants, transliteration, or semantic equivalence reliably. The confidence band is a simple score range, not a probability. Evaluate against a labeled Hindi/English dataset before operational use.
