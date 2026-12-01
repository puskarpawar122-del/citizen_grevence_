# API Documentation

Interactive OpenAPI docs are available at `/docs` while the server runs.

| Method | Endpoint | Role / purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/login` | Login; MFA code required once enabled |
| POST | `/auth/logout` | Audit logout; client discards stateless token |
| GET | `/auth/me` | Current identity |
| POST | `/auth/mfa/enroll` | Authenticated TOTP enrollment |
| POST | `/auth/mfa/confirm?code=123456` | Confirm MFA |
| POST | `/complaints` | Authenticated complaint intake |
| GET | `/complaints` | Authenticated complaint list |
| POST | `/complaints/import-csv` | Admin/analyst CSV import |
| GET | `/analytics/duplicates?threshold=0.35` | Admin/analyst/reviewer candidate matches |
| GET | `/analytics/root-causes` | Admin/analyst/reviewer operational grouping |
| POST | `/recommendations` | Admin/analyst propose an action |
| POST | `/recommendations/{id}/review` | Admin/reviewer approve or reject proposal |
| POST | `/interventions?complaint_id=1&action=...` | Authorized intervention creation |
| POST | `/interventions/{id}/complete?outcome=...` | Admin/reviewer completion |
| GET | `/reports/impact` | Descriptive metrics |
| GET | `/audit` | Admin-only audit listing |

All protected routes use bearer JWT authentication. The prototype uses stateless tokens; logout does not revoke an already-issued token. Production must add revocation/session management.
