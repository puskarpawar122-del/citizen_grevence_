# Administrator Manual — Version 2

- Start backend and frontend using the README commands, or run Docker Compose.
- Set `APP_SECRET_KEY`, `POSTGRES_PASSWORD` and other environment values securely.
- Development accounts are created only with `APP_ENV=development`; remove/replace all demo credentials before a shared environment.
- Use `/docs` to inspect the API contract.
- The current prototype has no administrative account CRUD UI. User provisioning must be performed through a controlled process.
- Review `/audit` as an administrator. Audit events are database rows and are not tamper-proof.
- MFA setup is available under Security & Settings. The provisioning URI contains a secret; do not share screenshots or logs of it.
- The map only plots supplied coordinates; it does not geocode addresses.
- Use authorized data only. Synthetic seed data is included for demonstration.
- Before production: configure HTTPS, session revocation, rate limits, managed secrets, encrypted backups, migrations, monitoring, retention, access reviews, privacy review, security testing and recovery drills.
