# Module branch workflow

## Scope

Apply this workflow before changing a module, feature, shared component group,
app, or documentation area.

## Required branch boundary

- Every independent module change has its own branch. Do not add unrelated
  modules to that branch.
- A module is a feature under `apps/web/src/features/<feature>`, a shared area
  such as `apps/web/src/components` or `apps/web/src/lib`, or an application
  under `apps/<app>`.
- If a change deliberately spans modules, use one branch only when the modules
  must ship together. Its name must name the primary module and the linked
  concern. Otherwise split the work into separate branches.
- Keep branches short-lived and based on the current integration branch. Do not
  switch branches or create one when the worktree contains uncommitted changes
  owned by another task; preserve that work and request a clean worktree or a
  dedicated worktree when separation is required.

## Branch names

Use the `codex/` prefix followed by a conventional branch type and a concise,
lowercase kebab-case module description:

```text
codex/<type>/<module>-<change>
```

Examples:

```text
codex/refactor/products-card-api
codex/feat/checkout-delivery-options
codex/fix/categories-image-fallback
codex/docs/shared-components-catalog
codex/chore/web-module-indexes
```

Choose `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `perf`, `ci`, or
`style` based on the change. A branch handles one reviewable purpose and one
module boundary. Shared modules may use `components`, `ui`, or `lib` as their
module name.

## Before merge

Confirm that the diff contains only the intended module and any necessary
consumer updates, public exports, tests, and agent documentation. Use one
logical conventional commit per reviewable change, then open or merge the
branch through the repository's normal review flow.
