# Version 2.0 Quality Improvement Pack

This document maps the project to the six requested evaluation dimensions. It distinguishes changes included in this package from work that still requires a real deployment, independent review, or user testing. Do not describe the project as security-certified or fully WCAG-conformant based on this checklist alone.

## 1. Code Quality

**Changes in this package**
- API title/version aligned to 2.0.0.
- Added a root service-discovery endpoint returning links to `/docs` and `/health`, so a browser visit to the Render service root no longer returns a 404.
- Kept API routes separated by purpose and retained Pydantic request schemas and SQLAlchemy models.
- Removed pre-filled administrator credentials from the login form and replaced the visible demo-password list with administrator-provided credential guidance.

**Further verification**
- Run formatting, linting, static type checks and dependency checks in CI.
- Refactor `main.py` into routers/services before expanding the API; avoid a large rewrite without regression coverage.

## 2. Security

**Changes in this package**
- Login form no longer pre-populates a known demo username/password.
- Existing backend startup guard rejects the known unsafe default secret outside development.
- Existing role checks, password hashing, JWT expiry and optional TOTP MFA remain in place.

**Required before production**
- Set a unique high-entropy `APP_SECRET_KEY` and a production `DATABASE_URL` in the hosting provider; never commit `.env`.
- Use HTTPS, restrict `CORS_ORIGINS` to the exact frontend origin, and use non-demo accounts with rotated passwords.
- Add login throttling/lockout, security headers, token revocation strategy, secrets rotation, backup/restore tests and an independent penetration test.
- Review privacy/retention rules and restrict access to complaint data. Do not upload real personal data into demo environments.

## 3. Efficiency

**Current baseline**
- Frontend refreshes its main data resources concurrently with `Promise.all`.
- API list endpoints have explicit result limits; duplicate analysis limits the comparison set.

**Improvements to implement and measure**
- Add pagination and indexed filters for complaint/recommendation/intervention lists.
- Move duplicate matching and CSV imports to background jobs for larger datasets.
- Measure p50/p95 API latency, query counts and memory on a representative, anonymized dataset before claiming performance gains.

## 4. Testing

**Included**
- API tests for root service discovery and health response.
- Tests for protected endpoints rejecting unauthenticated access.
- Existing NLP tests retained.

**Run locally**
```bash
pip install -r requirements.txt
pip install -r requirements-dev.txt
pytest -q
```

Frontend production build:
```bash
cd frontend
npm ci
npm run build
```

CI should run backend tests and the frontend build on every pull request. Add end-to-end tests for login, role permissions, grievance submission, reviewer approval and CSV validation before release.

## 5. Accessibility

**Changes in this package**
- Added a keyboard-visible skip link to the main content.
- Added explicit accessible names to key icon-only navigation, close, notification and sign-out controls.
- Added a visible `:focus-visible` indicator.

**Required validation**
- Test all workflows with keyboard only and a screen reader.
- Check heading order, form error announcements, dialog focus trapping/return, color contrast, zoom/reflow and chart text alternatives.
- Run axe or an equivalent automated scan, then manually review. Automated scans do not prove WCAG conformance.

## 6. Problem Statement Alignment

**Problem statement**
Public-service grievances can arrive in different languages and channels, repeat across locations/departments, and be difficult to prioritize consistently. Teams need a traceable way to register, categorize, review patterns, assign corrective actions and monitor outcomes.

**How the prototype addresses it**
- Captures grievance subject, description, category, department, language and optional location.
- Provides role-based access for administration, analysis and review.
- Offers duplicate-similarity signals and department/category grouping as explainable baselines.
- Records proposed recommendations, human review decisions and interventions.
- Reports descriptive operational counts and completion rates.

**Limitations that must remain visible**
- Similarity and category grouping are baseline signals, not validated AI causal inference.
- Recommendations require human review; the system must not automatically adjudicate complaints.
- Impact reports are descriptive and do not establish that an intervention caused an outcome.
- Model quality needs a labeled, representative evaluation dataset and documented precision/recall, language-wise performance and bias review.

## Release acceptance checklist

- [ ] Backend pytest suite passes.
- [ ] Frontend `npm ci && npm run build` passes.
- [ ] Production secret, database, CORS and HTTPS configured.
- [ ] Demo accounts disabled/rotated and real-user access provisioned securely.
- [ ] Backup and restore successfully tested.
- [ ] Keyboard and screen-reader workflows manually reviewed.
- [ ] Privacy, retention, access-control and incident-response reviews completed.
- [ ] Stakeholders confirm that displayed metrics and workflows match the grievance-management problem.
