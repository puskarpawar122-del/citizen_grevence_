# Limitations and Future Scope

## Limitations
- No frontend dashboard is bundled; Swagger UI is the current interactive interface.
- No production-grade identity provider or user administration.
- No Alembic migration history.
- No verified geospatial visualization or hotspot statistics.
- NLP is a simple lexical baseline; it does not understand semantic equivalence, transliteration, or code-mixing reliably.
- Root-cause groups are department/category buckets, not causal inference.
- No automated backup/restore job.
- No independent security, privacy, or model validation.

## Future scope
1. Add an accessible React dashboard with map layers and privacy-preserving aggregation.
2. Integrate evaluated multilingual sentence embeddings with human-labelled test sets.
3. Add Alembic migrations, rollback strategy, and migration CI.
4. Add session revocation, login throttling, recovery codes, and identity federation.
5. Add immutable audit export, SIEM integration, and retention enforcement.
6. Add privacy-preserving geospatial aggregation and minimum cohort thresholds.
7. Add intervention outcome measurement with comparison groups and careful causal evaluation.
8. Add accessibility, localization, load, resilience, and penetration testing.
