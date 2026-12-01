# Integrated Quality Review — Grievance System v2

## What is integrated in this bundle

This bundle consolidates the previously supplied improvement patches into one source tree:

- Backend startup configuration guard from the hardened patch (strong non-development secret and production non-SQLite database requirement).
- Complaint CSV upload bounds and coordinate validation from the hardened/pagination patch line.
- Bounded complaint pagination (`limit` 1–100, `offset` >= 0) with deterministic newest-first ordering.
- Complaint-list visibility rule: admin/analyst/reviewer can view operational records; all other roles are restricted to `created_by == current_user.id`. This is only a list-route policy, not complete endpoint-level RBAC.
- Explainable lexical duplicate screening with matching terms, heuristic bands, and an explicit human-review caveat.
- Frontend accessibility-oriented changes from the previous frontend patch (labels/announcements/reduced-motion related changes); these still require a manual keyboard and screen-reader audit.
- API, NLP, and focused visibility tests from the earlier patches.

## Six-area assessment

| Area | Current state in this bundle | Remaining verification/work |
|---|---|---|
| Code quality | Existing FastAPI/SQLAlchemy and React/TypeScript structure retained; patches consolidated | Linting, typing, router/service refactor, dependency scan |
| Security | Non-development secret/database startup checks; role gates on selected endpoints; basic complaint-list owner filter | Login throttling, token revocation, MFA secret encryption/recovery, safe user lifecycle, endpoint-wide ownership/department policy, security headers, threat model and penetration test |
| Efficiency | Bounded complaint pagination; duplicate comparison limited to recent 300 records | Add DB indexes, cursor pagination, indexed filters, async/background duplicate jobs, load tests |
| Testing | API, NLP, and focused list-visibility tests included | Execute full pytest with pinned dependencies; integration tests against isolated PostgreSQL; frontend build; browser tests |
| Accessibility | Frontend accessibility-oriented modifications included | WCAG 2.2 AA audit, keyboard-only test, screen reader test, contrast and focus checks |
| Problem alignment | Complaint intake, analytics, duplicate candidates, recommendations/interventions and audit workflow remain | Validate with users and labelled Hindi/English dataset; department-level assignment and escalation workflow |

## Important authorization limitations

The list endpoint filter does not automatically protect individual detail, update, delete, recommendation, intervention, analytics, export, or map endpoints. The current roles `admin`, `analyst`, and `reviewer` still have broad operational access. There is no complete department assignment model or citizen self-registration/role provisioning in this bundle. Do not use real citizen data until every route has been reviewed and negative authorization tests cover cross-user and cross-department access.

## AI limitations

Duplicate detection remains a token-based lexical cosine baseline. Matching terms are evidence of lexical overlap only. `confidence_band` is heuristic and is not a calibrated probability. It does not reliably resolve paraphrases, transliteration, spelling variants, or Hindi-English semantic equivalence. Root-cause grouping remains category/department grouping, not causal inference. Human review remains mandatory.

## Verification status for this generated bundle

- Python source syntax compilation: to be run in packaging environment; see release notes supplied with this ZIP.
- Full backend tests: must be run in the user's Python 3.12 virtual environment after installing `requirements-dev.txt`.
- Frontend production build: must be run after `npm.cmd install` in `frontend`.
- Manual accessibility, security, load, and production database testing: not performed by this packaging step.

## Production blockers

1. Configure PostgreSQL, migrations, backups, restore drills, and TLS.
2. Add login rate limiting/lockout, token revocation, secure MFA secret storage and recovery.
3. Implement endpoint-wide user/department authorization and role provisioning.
4. Add immutable/tamper-evident audit retention and privacy retention/deletion controls.
5. Run full test, frontend build, SAST/dependency scans, independent penetration test, WCAG audit, and load test.
6. Evaluate any semantic model against a labelled, consented, representative Hindi/English dataset before making AI accuracy claims.
