# Deployment Guide

## Local Docker
Install Docker Desktop, then run:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

## Production prerequisites — not included
- HTTPS reverse proxy and secure cookie/session strategy.
- Managed secrets; rotate signing and database credentials.
- PostgreSQL TLS, least-privilege database roles, encrypted backups.
- Alembic migrations and controlled release process.
- Rate limiting, account lockout, MFA recovery codes, token revocation.
- Centralized monitoring, alerting, immutable audit retention.
- Privacy impact assessment, data retention/deletion controls, access reviews.
- Independent security and accessibility assessments.
