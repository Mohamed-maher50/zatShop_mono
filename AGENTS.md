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
| Diagnose any technical issue or integration failure                                  | [systematic debugging](.agents/skills/systematic-debugging/SKILL.md)           |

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
