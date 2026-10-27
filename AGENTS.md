# Repository Agent Guide

## Load instructions just in time

This file is intentionally small. Read only the reference file that matches the
work being done; do not load every reference pre-emptively.

| Work                                                                                 | Read                                                                           |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Add or change a page, layout, loading/error boundary, or route handler               | [routing reference](.agents/references/nextjs-routing.md)                      |
| Create or restructure a feature, component, hook, view, server service, or export    | [feature boundaries](.agents/references/feature-boundaries.md)                 |
| Add, rename, move, or remove a component in `apps/web`                               | [component catalog](.agents/references/shared-components.md)                   |
| Add, rename, move, or remove module exports in `apps/web`                            | [module index rules](.agents/references/module-indexes.md)                     |
| Start work that changes a module, feature, or app                                    | [module branch workflow](.agents/references/module-branches.md)                |
| Change a form, server action, request payload, webhook payload, or domain input type | [validation and actions](.agents/references/validation-and-actions.md)         |
| Change next-intl, message keys, locale files, or API/UI shared copy                  | [localization](.agents/references/localization.md)                             |
| Move legacy code or complete verification                                            | [migration and verification](.agents/references/migration-and-verification.md) |

For a task that spans several areas, load only the relevant files from the
table. More-specific AGENTS.md instructions always take precedence.

## Always

- Preserve unrelated work in the worktree.
- Before editing a subdirectory, read and follow any nearer `AGENTS.md`.
- Use focused changes and proportionate verification.
- Import another feature only through its public API.
- Document every new `apps/web` component in the component catalog in the same change.
- Make each module's change on its own scoped branch.
- Keep generated files and build output out of hand-authored architecture work.
