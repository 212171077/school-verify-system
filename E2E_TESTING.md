# School Verify end-to-end testing

Two suites use real Angular production bundles and Chromium desktop/Pixel 7 emulation.

## Quick UI checks (mocked API)
From the monorepo root (Node 20+, npm):

```bash
./run-e2e-tests.sh --headless
./run-e2e-tests.sh --headless --project=desktop
./run-e2e-tests.sh --project=mobile
```

The mock API is in-memory per browser context, denies unhandled API routes, and blocks external requests. No real database or live website is used. It covers login/password reset, dashboard, home search and reporting, school registration UI, users/profile, school/incident reports, and all 25 maintenance lookups. It is not evidence of backend authorization or persistence.

## Full monorepo integration (Docker + real backend)
Prerequisites: Docker Engine with Compose v2, Node 20+, npm, Chromium dependencies (first time: `cd schools-verify-webapp-ng && npm ci --force && npx playwright install --with-deps chromium`).

```bash
./run-e2e-live-tests.sh --headless
./run-e2e-live-tests.sh --headless --project=desktop
./run-e2e-live-tests.sh --headless --project=mobile
./run-e2e-live-tests.sh --headless -g 'role authorization'
```

The runner builds independent web and Java 8 backend images from this checkout, starts a fresh MySQL 8 database and Mailpit, waits for seeded readiness, runs tests sequentially, captures logs and deletes only the generated Compose project and database volume even on failure. The test stack never reads the root production .env, application configs, TLS certificates or database dumps. Database access is guarded before Hibernate can create tables. Ports are loopback-only (default 4320 web, 8127 email; override with `E2E_WEB_PORT`/`E2E_MAIL_PORT`). An internal Docker network blocks runtime egress. SMTP goes only to Mailpit. All accounts end in example.invalid; no genuine data, credentials, or emails are used. Production deployment and Flutter are unchanged.

Assertions use real JWTs, real network responses and independent read-only queries against the disposable database; emails are verified in Mailpit. The test-only seed and readiness controller are included only in the E2E image. The mock and live suites exercise the same lookup CRUD flow, so UI and persistence regressions are checked independently.

## Reports
```bash
cd schools-verify-webapp-ng
npx playwright show-report ../test-results/reports/html
npx playwright show-report ../test-results/live/reports/html
```

Live startup and container logs: `test-results/live/logs/`. Reports include traces/screenshots on failure and JSON results. GitHub Actions runs both suites on PRs and pushes to master; results are uploaded even on failure. If the runner reports a build failure, inspect startup.log and stack.log. The first build requires downloads of Docker images, npm packages and Maven dependencies.

## Important test scope
The direct browser mock suite is the fast feedback path. Live tests authenticate with separate synthetic admin, supervisor, investigator and ordinary-user accounts, verify access restrictions, approval and reporting, exercise lookup persistence, and inspect captured password-reset/approval email. Desktop and mobile projects use separate mutation records in a freshly created database. Any failing application behavior is reported rather than silently corrected in the tests. The live stack requires a Docker daemon to verify end-to-end on MySQL.

### Existing issues surfaced by the harness
- SV-001: the login password-feedback overlay intercepted the mouse click in Chromium even after tabbing away. The dedicated pointer regression is an expected failure until the app fixes it; other authentication journeys press Enter on the real button (keyboard accessibility) rather than force-clicking or changing app CSS.
- SV-002: generic Reject Reason creation may fail because the entity declares a non-null deleted flag but the generic create service does not initialize it. The standalone live creation assertion is marked as an expected failure until the defect is fixed.
- SV-003: new registration's supervisor lookup currently searches for SPVS while security roles are stored as ROLE_SPVS. The standalone registration persistence check is an expected failure; it checks actual database state rather than trusting the asynchronous acceptance response.
- SV-004: an actual backend run using a temporary H2 MySQL-compatible database showed that reporting a bogus school returns success but fails to insert because the required deleted flag is null. The live write regression is an expected failure; the status lookup of an existing synthetic report runs independently.

Expected-failure tests still execute and become unexpected passes once fixed, prompting removal of the annotation. No application defects were patched as part of this testing PR.
