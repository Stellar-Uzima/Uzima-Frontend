# Draft contributor issues

These drafts describe bounded follow-up work. Confirm ownership and dependencies with the Uzima-Backend and Uzima-Contracts maintainers before treating integration tasks as implementation-ready.

## 1. Replace demo data with authenticated backend client

**Labels:** `help wanted`, `frontend`

**Description:** Several pages read local arrays or JSON files rather than a shared account-backed API. Agree on API schemas with Uzima-Backend and introduce a typed server-side client without exposing service credentials in the browser.

**Acceptance criteria**
- [ ] Backend endpoints, authentication, and error schemas are documented.
- [ ] Dashboard, task, healer, and profile data use the agreed client.
- [ ] Loading, empty, unauthorized, offline, and server-error states are covered.
- [ ] Tests mock HTTP responses and do not depend on production data.

## 2. Implement the Stellar XLM reward lifecycle

**Labels:** `help wanted`, `frontend`, `stellar`

**Description:** The current rewards content is illustrative; no reward balance or disbursement is verified on Stellar. Coordinate with Uzima-Backend and Uzima-Contracts to display real balances and transaction status.

**Acceptance criteria**
- [ ] Contract network, asset, contract ID, and backend transaction API are confirmed.
- [ ] UI distinguishes pending, successful, and failed transactions.
- [ ] Users explicitly confirm any wallet signature or payment.
- [ ] No signing secret or private key is stored in this frontend.
- [ ] Tests cover rejection, network failure, and duplicate submission.

## 3. Connect task completion and offline sync to the backend

**Labels:** `good first issue`, `help wanted`, `frontend`

**Description:** The offline queue posts to `/api/tasks/submit`, but that route is not implemented. Define a backend submission contract and safely reconcile queued tasks.

**Acceptance criteria**
- [ ] Route/client validates task payload and returns stable success/error shapes.
- [ ] Failed syncs remain queued with visible retry state.
- [ ] Duplicate replay is idempotent.
- [ ] Unit tests cover success, validation, retry, and permanent failure.

## 4. Finish push-notification registration

**Labels:** `good first issue`, `help wanted`, `frontend`

**Description:** The push hook reads a public VAPID key and calls `/api/notifications/token`, but no token-registration route exists in this frontend. Coordinate the secure registration contract with the backend.

**Acceptance criteria**
- [ ] Server registration endpoint and payload are documented.
- [ ] Permission denied, unsupported browser, and server errors are visible.
- [ ] Subscriptions can be revoked and do not expose private VAPID material.
- [ ] Tests cover unsupported and rejected permission flows.

## 5. Persist admin data outside the application filesystem

**Labels:** `help wanted`, `frontend`

**Description:** Admin demo APIs write JSON files in `data/`, which is not durable or concurrency-safe across serverless instances. Replace the store with the approved backend/database interface.

**Acceptance criteria**
- [ ] Reads/writes persist across deployments and instances.
- [ ] API authorization is enforced independently of the UI.
- [ ] Input validation and concurrent updates are covered by tests.
- [ ] Demo seed records are not presented as production users or metrics.

## 6. Add rate limiting and operational monitoring for admin sign-in

**Labels:** `help wanted`, `frontend`

**Description:** Admin access now requires a configured token and signed session, but token attempts are not rate-limited and there is no audit/monitoring integration.

**Acceptance criteria**
- [ ] Repeated failed sign-ins are rate limited using deployment-appropriate shared storage.
- [ ] Authentication events can be monitored without logging submitted tokens.
- [ ] Session expiry and invalid signature cases are covered.
- [ ] Deployment documentation describes credential rotation.

## 7. Add route-level browser smoke tests

**Labels:** `good first issue`, `help wanted`, `frontend`

**Description:** Unit tests cover utilities and an empty-state component, but there is no automated browser suite for the App Router, mobile navigation, or error states.

**Acceptance criteria**
- [ ] A supported browser test runner is added and documented.
- [ ] Public routes and admin sign-in redirect behavior are smoke-tested.
- [ ] At least one narrow/mobile viewport is exercised.
- [ ] Tests do not require live backend or wallet credentials.

## 8. Complete accessibility review across feature routes

**Labels:** `good first issue`, `help wanted`, `frontend`

**Description:** Perform keyboard and screen-reader review of tasks, healer booking, admin tables, and profile panels; prioritize accessible names, focus handling, and status announcements.

**Acceptance criteria**
- [ ] Findings are recorded with affected route and severity.
- [ ] Critical keyboard traps and unnamed controls are fixed.
- [ ] Loading and async errors are announced appropriately.
- [ ] Automated accessibility checks cover the most-used views.

## 9. Replace local filesystem persistence with deployment-safe wallet sessions

**Labels:** `help wanted`, `frontend`, `stellar`

**Description:** Wallet addresses are stored by anonymous cookie ID in a local JSON file. Define the backend ownership/session model so wallet association survives deployments and is tied to an authenticated user.

**Acceptance criteria**
- [ ] Wallet association requires an authenticated user session.
- [ ] Storage is durable and follows backend retention rules.
- [ ] Connect, switch, and disconnect behavior is consistent across tabs.
- [ ] Tests cover missing sessions and backend failures.

## 10. Review PWA build dependencies and cache policy

**Labels:** `help wanted`, `frontend`

**Description:** The current Next PWA plugin depends on legacy Workbox build packages. Dependency overrides currently clear known advisories, but evaluate supported maintenance options and review caching of authenticated/admin routes.

**Acceptance criteria**
- [ ] A maintained plugin or documented support plan is selected.
- [ ] Private/API/admin responses are not placed in shared caches.
- [ ] Offline fallback and update behavior remain intact.
- [ ] Production build and service-worker behavior are tested.

