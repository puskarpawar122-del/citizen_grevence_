# Quality Improvement Patch

This patch is a focused hardening pass on the supplied prototype. It does not claim production certification.

## Changes

- Validate `APP_ENV` and constrain access-token lifetime to 5–1440 minutes.
- Reject wildcard CORS origins; configure only trusted frontend origins.
- Require a unique secret of at least 32 characters outside development.
- Refuse `APP_ENV=production` with SQLite because local/ephemeral SQLite is not an appropriate production persistence configuration.
- Harden CSV import with a 5,000-row limit, whitespace normalization, paired latitude/longitude validation, and geographic range checks. Invalid rows roll back the import.
- Add API regression tests for invalid complaint coordinates and duplicate-analysis thresholds.
- Correct `.env.example` to show frontend origins on Vite's local port 5173.

## Verification status

- Python syntax compilation: passed in the build environment.
- Pytest: not completed in the build environment because `pyotp` is not installed there. Install `requirements-dev.txt` in the project's Python 3.12 virtual environment and run `python -m pytest -q`.
- Frontend build: not run in this patch pass.
- No penetration test, load test, accessibility audit, or production deployment test was performed.

## Deployment note

For production, set `APP_ENV=production`, configure a random `APP_SECRET_KEY` (at least 32 characters), configure `DATABASE_URL` to a persistent PostgreSQL database, and set `CORS_ORIGINS` to the exact deployed frontend origin(s). Do not use the development demo accounts in production.
