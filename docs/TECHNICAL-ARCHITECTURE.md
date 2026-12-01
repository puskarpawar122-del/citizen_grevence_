# Technical Architecture

## Components
- FastAPI application exposes REST endpoints and OpenAPI documentation.
- SQLAlchemy persistence layer supports SQLite for quick local runs and PostgreSQL for Docker.
- TOTP MFA uses pyotp; password hashes use bcrypt through Passlib.
- NLP baseline detects Devanagari text and tokenizes Latin/Devanagari words.
- Duplicate screening uses cosine similarity over token counts.
- Root-cause baseline groups records by department/category.
- Recommendation workflow separates proposal from reviewer approval.
- Audit events capture security-sensitive actions.

## Mermaid architecture
```mermaid
flowchart LR
  U[Authorized User] --> API[FastAPI REST API]
  API --> AUTH[Authentication and RBAC]
  AUTH --> MFA[TOTP MFA]
  API --> NLP[Hindi/English Text Baseline]
  NLP --> DUP[Duplicate Candidate Screening]
  NLP --> RCA[Operational Grouping]
  API --> HUMAN[Human Review Workflow]
  HUMAN --> INT[Intervention Tracking]
  API --> DB[(PostgreSQL)]
  AUTH --> AUDIT[Audit Events]
  API --> AUDIT
  INT --> REPORT[Descriptive Impact Report]
  DB --> REPORT
```

## Trust boundaries
The browser/client is untrusted. Authorization is enforced in API dependencies. Database credentials and signing secrets must be injected through a secret manager in production. Audit data must be protected from unauthorized modification.
