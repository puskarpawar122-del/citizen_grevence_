<<<<<<< HEAD
# Grievance Intelligence AI — Prototype

A local, synthetic-data prototype for grievance intake, bilingual text normalization, repeat-complaint similarity screening, root-cause grouping, human-approved recommendations, intervention tracking, and audit logging.

> **Prototype status:** This is a development/demo scaffold, not a production government system. It uses synthetic demonstration records only. Do not load real citizen data without formal authorization, a privacy impact assessment, and approved operational controls. Similarity scores are decision-support signals, not findings of fact. No grievance is automatically rejected and no citizen/officer is penalized.

## Included
- FastAPI REST API with password login, TOTP MFA enrollment/verification, logout, role checks, and audit events
- PostgreSQL via SQLAlchemy; SQLite fallback for local quick start
- Complaint registration and CSV import
- Hindi/English text normalization and transparent TF-IDF-style token similarity baseline
- Root-cause grouping baseline
- Recommendation proposals with explicit human approval
- Intervention records and basic impact summary
- Docker Compose, environment template, tests, CI workflow, and documentation

## Quick start (Windows 11 PowerShell)

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`. The default development database is SQLite at `./data/grievance.db`.

### Demo users
On first startup, the app creates these development-only accounts if they do not already exist:
- `admin` / `ChangeMe-Admin-123!` — administrator
- `analyst` / `ChangeMe-Analyst-123!` — analyst
- `reviewer` / `ChangeMe-Reviewer-123!` — reviewer

Change all passwords immediately. Demo credentials must never be used outside an isolated local environment. Admin can enroll MFA through `/auth/mfa/enroll`; scan the returned `otpauth_uri` with an authenticator app, then confirm using `/auth/mfa/confirm`.

## Docker (Windows 11 with Docker Desktop)

```powershell
Copy-Item .env.example .env
docker compose up --build
```

API: `http://localhost:8000`, interactive API docs: `http://localhost:8000/docs`.

## Run tests

```powershell
pip install -r requirements-dev.txt
pytest -q
```

## CSV format
Required columns: `subject,description,category,department,language`. Optional columns: `district,latitude,longitude`. Use UTF-8 CSV. Do not include direct identifiers in demonstration files.

## Important limitations
- NLP is a transparent lexical baseline, not a validated Hindi/English language model.
- Similarity and root-cause groups require human review; scores are not proof of duplication or causality.
- MFA is TOTP-based. Production deployments need recovery codes, rate limiting, secure session management, CSRF protections for browser sessions, and an approved identity lifecycle.
- Prototype RBAC is intentionally small. Production RBAC needs organization/department/record-level policy design and negative authorization testing.
- No real map tiles/geocoding are bundled. Coordinates are stored only when supplied; map visualization is a frontend integration task.
- Impact reporting is descriptive and does not establish causal attribution.
- Backup/restore scripts are examples and must be exercised against the deployment environment before use.
- Configure HTTPS, managed secrets, encryption at rest, retention schedules, audit-log integrity controls, monitoring, and independent security review before deployment.

## Project status
See `docs/TEST-REPORT.md` for the tests included and the distinction between tests executed and tests not yet executed. No production-readiness claim is made.
=======
# Grievance-Intelligence-AI-Version0.2
>>>>>>> be555d957d026b8c5362a974291cc394551efc7f
