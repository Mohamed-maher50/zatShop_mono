# Module index files

## Scope

Apply this rule to `apps/web/src/features`, `apps/web/src/components`, and
`apps/web/src/lib` whenever a module, component, utility, schema, or type is added,
renamed, moved, or removed.

## Required exports

- Each feature has a root `index.ts`. Explicitly re-export every named
  client-safe export from its components, views, hooks, schemas, types, data,
  and shared utilities, even when it has no external caller yet. Export types
  with `export type` and use named exports; never use `export *`.
- `src/components`, `src/components/ui`, and `src/lib` each have an `index.ts`
  that explicitly exports every named symbol they own. Export UI primitives
  through `src/components/ui/index.ts`. Export shared layout, typography,
  loading, and data tables through `src/components/index.ts`. Give colliding
  names clear aliases instead of dropping exports.
- Server-only implementations are exported through `server/index.ts` inside
  their feature. That is an `index.ts` entry point too, but is separate from the
  client-safe root entry point. Start it with `import "server-only"`. Keep an
  existing `server.ts` as a compatibility re-export only while callers migrate.
- Keep private implementation details unexported in their source files. Do not
  re-export generated build output, tests, secrets, database clients, Node-only
  modules, or `server-only` modules from a client-safe root `index.ts`.

## Imports

- Import another feature through `@/features/<feature>` or its server entry
  `@/features/<feature>/server`.
- Import shared UI and utilities through their directory `index.ts` when that
  does not create a cycle. Relative imports are fine inside the same module.
- Update the owning `index.ts` in the same change whenever an exported symbol
  changes. Remove stale exports and verify that the barrel type-checks.

```ts
import { Button } from "@/components/ui";
import { ProductCard } from "@/features/products";
import { searchProducts } from "@/features/products/server";
import { apiClient } from "@/lib";
```

The separation between client and server entry points is required by Next.js:
a barrel imported by a Client Component must not pull server-only code into its
module graph.
