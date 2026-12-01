# Security Assessment — Prototype

## Implemented in scaffold
- Password hashing using bcrypt.
- JWT signature and expiry validation.
- Role checks on protected analytical/review/audit endpoints.
- TOTP enrollment and verification.
- Input bounds on complaint fields and coordinates.
- CSV extension/size checks and UTF-8 parsing.
- Audit events for selected security and workflow actions.

## Known gaps / risks
- Demo credentials are seeded; remove seed accounts and force secure provisioning before deployment.
- No login throttling, lockout, password reset, recovery codes, or account lifecycle workflow.
- JWT logout is client-side token discard only; tokens are not revoked.
- No CSRF protection because API uses bearer tokens; browser session architecture needs review.
- CORS and secrets need environment-specific hardening.
- Audit rows are not tamper-evident or immutable.
- No field-level encryption, retention enforcement, or data-subject request workflow.
- No formal threat model, SAST/DAST, penetration test, or dependency scan executed as part of generating this scaffold.
- MFA secret is stored in the database without envelope encryption in this prototype.

## Required before production
Threat model, privacy impact assessment, independent penetration test, dependency/SBOM scan, secure secret management, database hardening, logging review, and disaster recovery validation.
