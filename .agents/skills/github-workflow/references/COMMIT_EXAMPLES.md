# Commit Message Examples — Real-World Reference

Real-world commit examples for every conventional commit type.
Copy and adapt to your needs.

---

## `feat` — New Features

```
feat(auth): add Google OAuth2 login

Integrates @googleapis/auth to handle code exchange and session creation.
Token is stored in an httpOnly cookie. User profile is fetched on first login
and stored in the DB. Subsequent logins update the last_login_at timestamp.

Closes #142
```

```
feat(dashboard): add export to CSV for all data tables

Users can now click "Export CSV" on any table component. Uses Papa Parse
for client-side serialization. Large datasets stream via a ReadableStream.
Max export size: 100,000 rows.

Closes #210
```

```
feat(i18n): add Arabic (ar) locale support

Adds RTL layout support using CSS logical properties. Arabic translations
provided by the localization team. Loaded lazily to avoid bundle bloat.

Closes #300
Co-authored-by: Translator <translator@company.com>
```

```
feat(api)!: redesign /v2/users response shape

BREAKING CHANGE: The /users endpoint now returns a paginated envelope.
Old: { data: User[] }
New: { data: User[], meta: { page, limit, total } }
Update all API consumers before upgrading.

Closes #188
```

---

## `fix` — Bug Fixes

```
fix(auth): prevent redirect loop on expired session

When the session expired during an active page visit, the middleware
would redirect to /login, which triggered a re-check, causing a loop.
Added a redirect guard using a session_expired query param.

Closes #201
```

```
fix(cart): handle null items array from legacy API

Legacy API clients may send null instead of [] for empty carts.
Added null coalescing at the cart reducer level.

Closes #177
```

```
fix(ui): correct z-index clash between modal and date picker

DatePicker portal was rendering at z-index 100, below the modal overlay
at z-index 200. Bumped DatePicker to z-index 210 and added stacking
context to the modal root.

Closes #155
```

```
fix(perf): prevent memory leak in WebSocket listener

The onmessage handler was not removed on component unmount, causing
listener accumulation in long-lived sessions. Fixed with cleanup in
useEffect return.

Closes #190
```

---

## `hotfix` — Urgent Production Patches

```
fix(security)!: escape user input in comment renderer

BREAKING CHANGE: comment content is now HTML-escaped on save.
Raw HTML in pre-existing comments will render as plain text.

CVE: CVE-2025-12345
Closes #999
```

```
fix(payment): prevent double-charge on network retry

Race condition: if the client retried the payment request before
the server responded, two charges could be created. Added idempotency
key (uuid v4 per session) to Stripe charge API calls.

Closes #987
```

---

## `refactor` — Code Restructuring

```
refactor(auth): extract token validation into AuthService

Moves all JWT logic from the middleware into a dedicated AuthService class.
No behavior change — all tests still pass. This enables easier mocking in tests
and will support pluggable auth providers in the future.

Refs #188
```

```
refactor(ui): consolidate Button variants into a single component

Before: 4 separate Button components (PrimaryButton, SecondaryButton, etc.)
After: 1 Button component with a `variant` prop.
All existing usages updated via codemod.

Refs #210
```

```
refactor(api): replace switch statement with strategy pattern

The 200-line switch in RequestHandler was unmanageable. Each case is
now a handler class implementing the IRequestHandler interface.
Handlers are registered in a map at startup.
```

---

## `docs` — Documentation

```
docs(readme): rewrite local development setup guide

Previous instructions assumed macOS. Now covers Windows (WSL2), macOS,
and Linux. Added troubleshooting section for common pnpm issues.
```

```
docs(api): add JSDoc comments to all public service methods

Required for auto-generated API reference site. Used TSDoc format
for compatibility with TypeDoc.

Closes #101
```

```
docs(architecture): add sequence diagram for auth flow

Uses Mermaid. Diagrams the full OAuth2 flow including token refresh.
Placed in docs/architecture/auth-flow.md.
```

---

## `chore` — Maintenance

```
chore(deps): upgrade Next.js from 14.2.3 to 15.2.1

Security patch (GHSA-xxxx) and performance improvements.
No API surface changes. Verified all pages render correctly.
See migration guide: https://nextjs.org/docs/upgrading
```

```
chore(ci): pin GitHub Actions to commit SHAs for security

Follows security hardening best practices. Prevents supply-chain attacks
from compromised action versions.

See: https://docs.github.com/en/actions/security-guides
```

```
chore: remove deprecated React.FC type from all components

React.FC is no longer recommended. Replaced with explicit return type
annotations (JSX.Element | null). Applied via codemod.
```

---

## `perf` — Performance

```
perf(images): convert hero images to WebP with srcset

Reduces average image payload by 62% on mobile. Added <picture> tags
with WebP + PNG fallback. Tested on Chrome, Firefox, Safari.

Closes #300
```

```
perf(api): add Redis caching to GET /products

Cache TTL: 5 minutes. Cache is invalidated on POST/PUT/DELETE to /products.
Reduces DB queries by ~80% during peak traffic.

Closes #210
```

```
perf(bundle): enable dynamic imports for heavy chart library

recharts was being bundled eagerly, adding 280KB to the initial bundle.
Now loaded dynamically only when a dashboard page is visited.
Reduces initial JS parse time by ~400ms on mobile.
```

---

## `test` — Tests

```
test(auth): add unit tests for JWT refresh logic

Covers: expired token, malformed token, valid token, missing claims.
Uses vitest with msw for API mocking. Coverage: 94%.

Closes #155
```

```
test(e2e): add Playwright test for complete checkout flow

Tests: add to cart → checkout → payment (Stripe test card) → confirmation.
Runs in CI against the staging environment.

Closes #200
```

---

## `ci` — CI/CD

```
ci: add GitHub Actions workflow for E2E tests

Runs Playwright on every PR targeting main.
Uses Vercel preview deployments as the test target.
Matrix: Chrome, Firefox, WebKit.
```

```
ci: enable turbo remote caching in CI

Reduces build time from 4m30s to ~45s on cache hits.
Cache stored in Vercel remote cache.
```

---

## `style` — Formatting

```
style: apply prettier v3 formatting to all source files

No logic changes. Run: npx prettier --write "src/**/*.{ts,tsx,css}"
```

---

## `revert` — Reverts

```
revert: feat(auth): add Google OAuth2 login

This reverts commit d4e5f6a because the session cookie was incompatible
with the load balancer's sticky session config. Will re-implement in #350.
```

---

## Breaking Change Patterns

### Type-level breaking change (recommended)

```
feat(api)!: change response shape for /users

BREAKING CHANGE: Response is now paginated.
Old: User[]
New: { data: User[], meta: Pagination }
```

### Footer-only breaking change

```
refactor(db): switch from UUID v4 to ULID for primary keys

BREAKING CHANGE: All existing IDs are UUID format. New records will use ULID.
Mixed IDs in the DB during migration window. Run migration script before
upgrading: scripts/migrate-ulid.ts
```

### Chained breaking changes (release notes)

```
feat(auth)!: require MFA for all admin accounts

BREAKING CHANGE: Admin users without MFA configured will be blocked
from logging in. Notify admins before deploying.

Closes #500
```
