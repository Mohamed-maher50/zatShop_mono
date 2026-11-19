# Repository Agent Guide

## Load instructions just in time

This file is intentionally small. Read only the reference file that matches the
work being done; do not load every reference pre-emptively.

| Work                                                                                 | Read                                                                           |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Add or change a page, layout, loading/error boundary, or route handler               | [routing reference](.agents/references/nextjs-routing.md)                      |
| Add or change a dashboard page backed by a large or paginated data table             | [dashboard table pages](.agents/references/dashboard-table-pages.md)           |
| Add or change dashboard CRUD Server Actions, cache tags, or client invalidation      | [dashboard CRUD actions](.agents/references/dashboard-crud-actions.md)         |
| Add or change dashboard create, edit, delete, or status forms                        | [dashboard CRUD forms](.agents/references/dashboard-crud-forms.md)             |
| Roll dashboard CRUD behavior out across one or more features                         | [dashboard CRUD rollout](.agents/references/dashboard-crud-rollout.md)         |
| Create or restructure a feature, component, hook, view, server service, or export    | [feature boundaries](.agents/references/feature-boundaries.md)                 |
| Add, rename, move, or remove a component in `apps/web`                               | [component catalog](.agents/references/shared-components.md)                   |
| Add, rename, move, or remove module exports in `apps/web`                            | [module index rules](.agents/references/module-indexes.md)                     |
| Start work that changes a module, feature, or app                                    | [module branch workflow](.agents/references/module-branches.md)                |
| Change a form, server action, request payload, webhook payload, or domain input type | [validation and actions](.agents/references/validation-and-actions.md)         |
| Extract or define OpenAPI components, or use API request/response types              | [OpenAPI components](reference/openapi-components.md)                          |
| Change next-intl, message keys, locale files, or API/UI shared copy                  | [localization](.agents/references/localization.md)                             |
| Create or change a client form, including search and filter inputs                   | [React Hook Form](.agents/references/react-hook-form.md)                       |
| Move legacy code or complete verification                                            | [migration and verification](.agents/references/migration-and-verification.md) |
| Diagnose any technical issue or integration failure                                  | [systematic debugging](.agents/skills/systematic-debugging/SKILL.md)           |
| Write or change code that defines behavior, interfaces, or module structure          | [codebase design](.agents/skills/codebase-design/SKILL.md)                     |

For a task that spans several areas, load only the relevant files from the
table. More-specific AGENTS.md instructions always take precedence.

## Always

- Preserve unrelated work in the worktree.
- Before editing a subdirectory, read and follow any nearer `AGENTS.md`.
- Use focused changes and proportionate verification.
- Import another feature only through its public API.
- Before extracting API schemas or defining API-facing types, follow the
  [OpenAPI components reference](reference/openapi-components.md). Reuse
  generated component types and never hand-edit `apps/web/src/lib/api-schema.ts`.
- Document every new `apps/web` component in the component catalog in the same change.
- Make each module's change on its own scoped branch.
- Keep generated files and build output out of hand-authored architecture work.

## Code design

- For every code change, read the codebase design skill before deciding where
  behavior belongs or what a caller should know. Use it as a design reference,
  not as a mandate to restructure code outside the task.
- Before adding a method, helper, or abstraction, inspect existing owners of the
  behavior. Keep each business rule in one authoritative place. Combine methods
  only when they represent the same concept and should change together; avoid
  pass-through wrappers and speculative interfaces.
- Keep inputs and outputs explicit at module and external contract seams. Do not
  use broad object spreads or rest parameters to hide which fields are accepted,
  overwritten, forwarded, or returned. Use them when the shape and precedence are
  intentional and clear from the surrounding types and code.
- When replacing a path, update its callers and remove the superseded logic.
  Verify behavior through the module's public interface.

## Technical issues and integrations

- For any technical issue, read and apply the systematic debugging skill before
  proposing or making a fix. Use its full investigation, pattern comparison,
  hypothesis testing, and implementation sequence; do not skip it because a fix
  looks obvious. Use its supporting techniques when the issue calls for them.
- Reproduce the issue, inspect errors and recent changes, and trace the affected
  data or behavior through the relevant layers. Review prior fixes and working
  examples. Identify the source of the failure with evidence before changing code.
- Decide whether the cause is a local defect or a design problem. If repeated
  fixes, duplicated logic, or cross-layer coupling point to a design problem,
  explain the necessary architecture change before implementing it. Do not stack
  another workaround on top of earlier attempts.
- For a new or changed integration, establish the external contract and inspect
  the existing internal flow first. Put each required translation at its owning
  boundary, with one canonical representation. Remove obsolete paths and callers
  when replacing behavior; preserve unrelated code.
- Add a regression case that fails for the confirmed issue before implementing
  the fix. Verify the actual behavior at the affected boundary, run relevant
  tests, and report the cause, impact, change, and evidence of the result.
