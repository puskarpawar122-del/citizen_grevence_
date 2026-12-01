# Test Report — Version 2

Test execution performed in the package-generation environment (Python 3.13.5, Node 22.16.0).

| Check | Status | Observed result |
|---|---|---|
| Python source compilation | PASS | `python -m compileall -q app tests` completed successfully |
| NLP unit tests | PASS | `pytest -q tests/test_nlp.py` — 4 passed after fixing floating-point cosine overshoot |
| Full backend test collection | FAIL | `pytest -q` cannot import the API because `pyotp` is not installed in the execution environment; install `requirements-dev.txt` first |
| Frontend dependency/lock generation | NOT TESTED | `npm install --package-lock-only` timed out; no lockfile is claimed |
| Frontend production build | NOT TESTED | Requires successful npm dependency installation |
| Browser workflows | NOT TESTED | No browser E2E run |
| MFA / RBAC integration | NOT TESTED | Requires full dependency installation and role matrix tests |
| Docker / PostgreSQL | NOT TESTED | No container integration run |
| Migration / backup restore | NOT TESTED | Alembic migrations and restore automation are not included |
| AI quality evaluation | NOT TESTED | No expert-labelled bilingual benchmark supplied |
| Dependency vulnerability scan | NOT TESTED | Run an approved scanner before deployment |
| Penetration / DAST / privacy assessment | NOT TESTED | Independent review required |

A FAIL above describes the attempted full-suite collection in this environment, not proof that the application fails after installing the declared dependencies. Do not change a status to PASS without re-running and retaining evidence.

## Build notes

The npm lockfile command timed out in this environment; run `npm install` in `frontend/` on a network-enabled development machine, retain the generated `package-lock.json`, then run `npm run build`.
