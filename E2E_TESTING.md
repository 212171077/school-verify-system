# School Verify end-to-end testing

Two suites use real Angular production bundles and Chromium desktop/Pixel 7 emulation.

## Quick UI checks (mocked API)
From the monorepo root (Node 22.22.2+ (22.x) or Node 24.15+ (24.x), npm):

```bash
./run-e2e-tests.sh --headless
./run-e2e-tests.sh --headless --project=desktop
./run-e2e-tests.sh --project=mobile
```

The mock API is in-memory per browser context, denies unhandled API routes, and blocks external requests. No real database or live website is used. It covers login/password reset, dashboard, home search and reporting, school registration UI, users/profile, school/incident reports, and all 25 maintenance lookups. It is not evidence of backend authorization or persistence.

## Full monorepo integration (Docker + real backend)
Prerequisites: Docker Engine with Compose v2, Node 22.22.2+ (22.x) or Node 24.15+ (24.x), npm, Chromium dependencies (first time: `cd schools-verify-webapp-ng && npm ci && npx playwright install --with-deps chromium`).

```bash
./run-e2e-live-tests.sh --headless
./run-e2e-live-tests.sh --headless --project=desktop
./run-e2e-live-tests.sh --headless --project=mobile
./run-e2e-live-tests.sh --headless -g 'role authorization'
```

The runner builds independent web and Java 8 backend images from this checkout, starts a fresh MySQL 8 database and Mailpit, waits for seeded readiness, runs tests sequentially, captures logs and deletes only the generated Compose project and database volume even on failure. The test stack never reads the root production .env, application configs, TLS certificates or database dumps. Database access is guarded before Hibernate can create tables. Ports are loopback-only (default 4320 web, 8127 email; override with `E2E_WEB_PORT`/`E2E_MAIL_PORT`). MySQL, Spring Boot, and Mailpit remain on an internal network. Only the Nginx HTTP gateway also joins a host-access bridge so its two loopback ports are reachable; it does not forward IP packets. SMTP goes only to Mailpit. All accounts end in example.invalid; no genuine data, credentials, or emails are used. Production deployment and Flutter are unchanged.

Assertions use real JWTs, real network responses and independent read-only queries against the disposable database; emails are verified in Mailpit. The test-only seed and readiness controller are included only in the E2E image. The mock and live suites exercise the same lookup CRUD flow, so UI and persistence regressions are checked independently.

## Reports
```bash
cd schools-verify-webapp-ng
npx playwright show-report ../test-results/reports/html
npx playwright show-report ../test-results/live/reports/html
```

Live startup, readiness, container status and container logs: `test-results/live/logs/`. The runner prints failing endpoint/status and recent stack logs before automatic teardown. For slower hosts, use `E2E_READY_TIMEOUT_SECONDS=300 ./run-e2e-live-tests.sh --headless`. The host readiness regression tests run with `node --test e2e-live/wait-ready.test.mjs` (no Docker required). Reports include traces on failure, screenshots on every browser test, named intermediate screenshots, and JSON results. GitHub Actions runs both suites on PRs and pushes to master; results are uploaded even on failure. If the runner reports a build failure, inspect startup.log and stack.log. The first build requires downloads of Docker images, npm packages and Maven dependencies.

### Automatic screenshot gallery (desktop and mobile)
Each normal test run automatically saves screenshots on successful and failed browser tests. Named checkpoints additionally capture populated pages, all 25 lookup screens, each school-registration and public-report wizard step, school approval, investigation and account dialogs, profile, public pages and exception screens. API-only tests do not open a browser, so they have no screenshot. The legacy Roma UI-kit/demo routes are not School Verify product pages and are excluded.

Open either of these files in your browser from the repository root after running the corresponding suite:

- Mock UI: `test-results/reports/screenshots/index.html`
- Docker integration: `test-results/live/reports/screenshots/index.html`

The gallery groups screenshots by desktop/mobile, with the originating test and result. Click any thumbnail to open the full PNG. Images are saved next to the gallery under `images/`; keep that folder with the index when copying or extracting CI artifacts. The latest run replaces its own gallery (mock and live remain separate). Screenshots also appear as attachments in the normal Playwright HTML report. Existing GitHub Actions artifact uploads include the galleries even on failures. No production credentials or data are used.

## Important test scope
The direct browser mock suite is the fast feedback path. Live tests authenticate with separate synthetic admin, supervisor, investigator and ordinary-user accounts, verify access restrictions, approval and reporting, exercise lookup persistence, and inspect captured password-reset/approval email. Desktop and mobile projects use separate mutation records in a freshly created database. Any failing application behavior is reported rather than silently corrected in the tests. The live stack requires a Docker daemon to verify end-to-end on MySQL.

### Regressions fixed by the harness
- SV-001: login's password-feedback overlay intercepted mouse clicks. Existing-password fields no longer show strength feedback, and the pointer regression must pass normally.
- SV-002: new Reject Reasons did not initialize the required deleted flag. Creation now persists an active record.
- SV-003: school registration looked up `SPVS` instead of `ROLE_SPVS`. The live test verifies the persisted school, assigned supervisor, approval task and captured email.
- SV-004: public bogus-school submissions failed to persist because the deleted flag was null. New reports initialize the flag and invalidate the reported-institution cache; the live test checks the generated reference, investigator, notification and status page.
- Sector: the independent database assertion now uses the lowercase `sector` table generated by Hibernate on case-sensitive Linux MySQL.
- Registered Users: a password reset could populate a cache of JPA User entities with uninitialized lazy roles. Later requests could fail when building the user list. User reads are fresh and the admin list maps roles inside a read-only transaction. The live tests verify the user list immediately after password reset and through the actual Registered Users page.

All of these regression tests are normal passing assertions, not expected failures. Run just the affected desktop and mobile scenarios after updating the branch:

```bash
./run-e2e-live-tests.sh --headless -g 'password reset persists|Sector real database CRUD|Reject Reason creation|public reporting persists|Registered Users loads|registration persists'
```

### Web dependency security

The web app uses Angular 20 LTS, PrimeNG 20, and the Angular application builder. The build and test images use Node 22; local Node must satisfy `package.json`'s engines range. Run `npm ci` (without `--force`) and `npm audit` in `schools-verify-webapp-ng` before testing. `npm audit --omit=dev` checks the application dependency subset; the full audit also covers development, build and test tooling.

The scoped npm overrides bridge published security fixes not yet picked up by Angular 20's pinned build/CLI packages (Vite, Semver, Beasties, Pacote) and their vulnerable Tar/WebSocket dependencies. Re-evaluate them when upgrading Angular; do not blindly run `npm audit fix --force`. No backend or Flutter dependency changes are included in this web audit remediation.

## Pre-merge coverage expansion

Before the design refresh, the suites collected **92 mock browser executions** (46 scenarios × two Chromium projects) and **134 live executions** (67 scenarios × two projects), with no expected-failure annotations. This is scenario coverage, not a measured source-line or branch-coverage percentage.

- Account authorization: own-account token refresh, issuer/audience/expiry/invalid token checks, disabled/deleted accounts, forced password-change gate, cross-account denial, profile/address/image updates, old/mismatched passwords and duplicate email checks. A signed initial-password token cannot access protected routes until the forced change is completed. Password-change notifications omit the new password.
- Role permissions: mock login returns role-specific identities/menu/permissions; the real stack verifies worker, supervisor, investigator and admin access to read-only form dropdowns, school verification and admin-only lookup writes. Supervisor rejection reasons are readable by supervisors but lookup mutations remain admin-only. School/task and assigned-investigation actions validate the actor, ownership and task association; deleted, disabled or inactive staff cannot receive new assignments.
- Full school lifecycle: ordinary users complete all five Angular form steps; supervisors open actual tasks, approve or reject with reasons, and receive/trigger captured emails. Tests verify database state and public accreditation visibility. Duplicate existing NATEMIS registration, denied actor/task mismatch, rejected school deletion and invalid lookup requests are covered.
- Real investigator UI: assigned school/incident reports, details, feedback, status transitions, history and closure, including denial of writes to records assigned elsewhere.
- User management and My Profile: role-based filtering and clear, create/edit/delete via browser, role updates, personal information, normal password change and profile photo.
- Public workflow edges: invalid/empty search/reference feedback, full reporting wizard with validation, incomplete requests, anonymous incident image and private acknowledgment, contact submission and emails, welcome data/statistics, and all 25 lookup screens exercising database CRUD.

Run a focused set of the new live regressions:

```bash
./run-e2e-live-tests.sh --headless 11-account-security 25-public-edges 31-school-permissions 32-school-ui 41-profile-ui
```

### Deployment checks

- Review historic school records with missing or non-final approval status. Public accreditation now returns only approved/accredited statuses (APPROVED, PROVISIONAL_APPROVED, ACTIVE and IN_ACTIVE); pending, rejected and null-status records are not represented as verified. The authorized All Schools view uses a separate protected full-record endpoint. Do not mass-set statuses without verifying historical accreditation.
- Older refreshed JWTs that used the incorrect issuer will require sign-in again. Changing the account email also requires re-authentication because it is the token subject. Authentication uses the School Verify issuer and signed user identifier.
- Contact messages can now use the full 500-character validated limit; ensure the deployed `contact_us.message` column is at least VARCHAR(500). The repository uses Hibernate schema update; back up and verify the schema before rollout.
- Email addresses on new anonymous incident reports are used only to deliver the reference and are omitted from application records/mail logs. Historical anonymous contact fields are redacted from API responses; separately review historic retention if required.
- Existing duplicate NATEMIS and email checks reject sequential duplicates. A unique database constraint/migration would be needed to guarantee uniqueness across concurrent application instances and requires review of existing data before adding it.
- Desktop and mobile **Chromium emulation** are covered; Safari, Firefox, native Flutter and performance/load/penetration testing are separate. The existing GitHub Actions billing restriction is independent of local test results.

## Responsive web design review

The mock suite now collects **136 browser executions** (68 scenarios × two Chromium projects), and the live suite collects **150 executions** (75 scenarios × two projects). The browser suite includes desktop and Pixel 7 layout regressions for the shared navigation, dashboard, school list, registration form, public verification, login, user management and My Profile. Tests check viewport fit and mobile action placement as well as the existing functional assertions. Existing live scenarios remain the required database and authorization regression gate.

The full mock and live runs now create screenshot galleries automatically. To run only the design checks and optionally export additional standalone PNGs of the production build with synthetic data:

```bash
E2E_DESIGN_SCREENSHOT_DIR="$PWD/design-screenshots" ./run-e2e-tests.sh --headless 06-responsive-design
```

Screenshots are local review artifacts; do not commit screenshots, real user data or credentials. The mock data is illustrative, not actual school statistics. The redesign only affects the Angular web app.

## School edit and reapproval regression

The All Schools editor submits only changed fields, preserves the school identity and creator, and sends the record back to Pending approval. The public directory excludes the edited school until approval. The assigned supervisor receives an existing reopened review task, or a new task for an imported school without one. The editor cannot decide their own update, a stale review is rejected, and a pending school cannot be edited again until its review is complete.

Run the school and similar administrative actions, landing page and favicon checks:

```bash
./run-e2e-tests.sh --headless 05-user-ui.spec.ts 09-investigation-actions.spec.ts 09-public-welcome.spec.ts 09-brand-icon.spec.ts 10-school-editor.spec.ts
./run-e2e-live-tests.sh --headless 44-school-editor.spec.ts 45-imported-school-review.spec.ts
```

The live tests cover cancellation, duplicate NATEMIS and invalid changes, role permissions, real persistence, separate accreditation and operating statuses, creation/reopening of supervisor tasks, stale/self-approval denial, approval and rejection, public directory filtering, legacy existing-ID registration updates, and confirmed deletion. Both test suites restrict browser traffic to loopback; Angular CLI analytics is disabled.

## Legacy public school directory

Original Gauteng imported directory records with a NULL approval status must remain visible if they have an actual linked Gauteng import, no registration creator and no open review task. Pending/rejected records and unverified NULL-status records remain excluded. Editing a legacy imported record moves it into the same supervisor-review flow; no schema or production data mutation is needed.

```bash
./run-e2e-tests.sh --headless 11-public-directory.spec.ts 12-public-card-directory.spec.ts
./run-e2e-live-tests.sh --headless 45-imported-school-review.spec.ts 46-legacy-public-directory.spec.ts
```

The tests check default list loading, empty-directory retry, keyword and field-filter controls on desktop/mobile, legacy visibility, and continued exclusion of explicit or outstanding reviews.

The public directory shows vertically stacked school cards, six per page, on desktop and mobile. The count, remaining schools and Previous/Next controls are based on the complete filtered result set. The card regression uses 2,060 synthetic schools, tests keyword and field filtering across the full dataset, pagination reset, partial last page, no-match feedback and More Info. Screenshots of the six-card section and expanded filters are included in the gallery.

## Investigation list alignment

Run `./run-e2e-tests.sh --headless 13-report-table-layout.spec.ts 09-investigation-actions.spec.ts`. The new layout regression covers all four school/incident report lists at narrow desktop and mobile widths: every status label stays on one line, primary Feedback/Details and the More actions trigger stay aligned, and no horizontal table or page overflow occurs. The compact rows show the report identity, reference, reported date and status; the complete report narrative remains in Details. The menu exposes investigator, reporter and investigation history for the correct selected record. Tests cover multiple records, Escape dismissal, menu actions, role visibility and feedback persistence. The screenshot gallery includes the compact lists and opened menus.
