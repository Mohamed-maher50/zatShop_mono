# Branch Types — Complete Reference

## Standard Types

### `feat/` — New Features

Use for any work that introduces **new functionality** visible to the end user or consuming service.

**Branch examples:**
```
feat/user-registration-flow
feat/PROJ-42-dark-mode-toggle
feat/add-stripe-payment-integration
feat/PROJ-99-multi-language-support
```

**Commit examples:**
```
feat(auth): add Google OAuth2 login
feat(dashboard): add export to CSV functionality
feat(ui): implement skeleton loading states
feat(api): add pagination to /users endpoint
```

**When to use:** New API endpoints, new UI components, new business logic, new integrations.

---

### `fix/` — Bug Fixes

Use for resolving **existing functionality** that is broken or behaving incorrectly.

**Branch examples:**
```
fix/PROJ-77-login-redirect-loop
fix/null-reference-on-empty-cart
fix/PROJ-55-date-picker-timezone
```

**Commit examples:**
```
fix(auth): prevent redirect loop on expired session
fix(cart): handle null items array gracefully
fix(ui): correct z-index clash on modal and tooltip
```

**When to use:** Bug reports, regression fixes, edge case handling.

---

### `hotfix/` — Urgent Production Patches

Use for **critical issues in production** that cannot wait for the normal release cycle.

**Branch from:** `main` (always, never from develop)

**Branch examples:**
```
hotfix/critical-xss-in-comment-field
hotfix/payment-double-charge-race-condition
hotfix/v2.3.1-security-patch
```

**Commit examples:**
```
fix(security)!: escape user input in comment renderer

BREAKING CHANGE: comment HTML is now fully escaped.
Pre-existing comments with raw HTML will render as plain text.
```

**Workflow:**
1. Branch from `main`
2. Fix → commit → PR → expedited review (1 approver)
3. Merge to `main` → tag patch release
4. Cherry-pick back to `develop`

---

### `refactor/` — Code Restructuring

Use when you are **restructuring code** without changing external behavior or fixing bugs.

**Branch examples:**
```
refactor/PROJ-88-extract-auth-service
refactor/split-monolith-user-module
refactor/consolidate-api-error-handling
```

**Commit examples:**
```
refactor(auth): extract token validation into AuthService
refactor(ui): move shared hooks to /hooks directory
refactor(api): consolidate error response format
refactor(db): replace raw SQL with query builder
```

**When to use:** Extract functions/classes, rename symbols, move files, remove dead code, simplify complex conditionals.

---

### `docs/` — Documentation

Use for **documentation-only** changes — no source code logic changes.

**Branch examples:**
```
docs/update-api-reference
docs/add-contributing-guide
docs/PROJ-10-architecture-diagram
```

**Commit examples:**
```
docs(readme): add local development setup instructions
docs(api): document /auth endpoints with examples
docs(contributing): add conventional commit guide
docs(changelog): add v2.4.0 release notes
```

**Includes:** README, JSDoc/TSDoc comments, API docs, architecture diagrams, CHANGELOG.

---

### `chore/` — Maintenance & Housekeeping

Use for **maintenance tasks** that don't change production behavior — dependencies, tooling, configuration.

**Branch examples:**
```
chore/upgrade-eslint-v9
chore/remove-deprecated-lodash-usage
chore/update-github-actions-versions
```

**Commit examples:**
```
chore(deps): upgrade Next.js to 15.2.1
chore(ci): pin action versions for security
chore(config): add .editorconfig for consistent indentation
chore(deps): remove unused @types/lodash package
```

**When to use:** Dependency upgrades, config changes, build tooling, removing dead packages.

---

### `perf/` — Performance Improvements

Use for changes that **improve performance** without changing external behavior.

**Branch examples:**
```
perf/lazy-load-dashboard-charts
perf/PROJ-101-optimize-db-queries
perf/reduce-bundle-size-with-dynamic-imports
```

**Commit examples:**
```
perf(images): convert PNGs to WebP format
perf(api): add Redis caching to /products endpoint
perf(ui): virtualize long lists with react-window
perf(db): add index on users.email for faster lookups
```

---

### `test/` — Tests

Use for **adding or fixing tests** with no production code changes.

**Branch examples:**
```
test/add-auth-integration-tests
test/PROJ-66-e2e-checkout-flow
test/fix-flaky-dashboard-snapshots
```

**Commit examples:**
```
test(auth): add unit tests for token refresh logic
test(api): add integration tests for /users CRUD
test(e2e): add Playwright tests for checkout flow
test(ui): fix flaky snapshot test for DatePicker
```

---

### `ci/` — CI/CD Pipeline

Use for changes to **CI/CD configuration** and workflows.

**Branch examples:**
```
ci/add-playwright-e2e-workflow
ci/improve-build-caching
ci/PROJ-55-add-sonar-quality-gate
```

**Commit examples:**
```
ci: add GitHub Actions workflow for E2E tests
ci: enable build caching with turbo
ci(deploy): add staging environment deployment step
ci: fail on any TypeScript error in CI
```

---

### `style/` — Formatting & Lint

Use for **purely cosmetic changes** — whitespace, formatting, semicolons, quotes. Zero logic changes.

**Branch examples:**
```
style/apply-prettier-to-src
style/fix-eslint-warnings
```

**Commit examples:**
```
style: apply prettier formatting to all TS files
style(ui): fix inconsistent quote style in components
style: add trailing commas per prettier config
```

---

### `build/` — Build System

Use for changes to the **build system** or external dependencies.

**Commit examples:**
```
build: migrate from webpack to vite
build(deps): update peerDependencies for React 19
build: add TypeScript path aliases
```

---

### `revert/` — Reverts

Use when reverting a previous commit.

**Commit examples:**
```
revert: feat(auth): add Google OAuth2 login

This reverts commit abc1234 due to unexpected session conflicts.
```

---

## Branch Naming Quick Reference

```
feat/<ticket>-<description>     → New features
fix/<ticket>-<description>      → Bug fixes
hotfix/<description>            → Urgent production patches
refactor/<ticket>-<description> → Code restructuring
docs/<description>              → Documentation
chore/<description>             → Maintenance tasks
perf/<ticket>-<description>     → Performance improvements
test/<description>              → Test additions/fixes
ci/<description>                → CI/CD changes
style/<description>             → Formatting/lint
build/<description>             → Build system
release/v<semver>               → Release preparation
```
