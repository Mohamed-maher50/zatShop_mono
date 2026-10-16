# Next.js App Router Architecture Guide

## Purpose

Use this guide when creating or evolving a single Next.js codebase that contains both:

- a public-facing website (marketing, catalogue, public product pages); and
- an authenticated dashboard (workspace, admin, account, operational tools).

Build by **feature/domain**, not by technical layer across the whole application. Routes compose feature views; features own their UI, hooks, validation, and domain types. Keep routes thin and make server/client boundaries explicit.

## Core rules

1. Use the App Router under `src/app`.
2. Use route groups to organize URL-independent areas: `(public)` and `(dashboard)`.
3. Put product capabilities in `src/features/<feature-name>`; do not create global `components`, `hooks`, or `types` folders for feature-specific code.
4. Keep `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, and `route.ts` small. They should select a view, pass route data, and define Next.js metadata/boundaries—not contain business logic.
5. Default to Server Components. Add `'use client'` only to the smallest interactive component or view that needs browser APIs, local state, effects, or event handlers.
6. Keep server-only data access and mutations behind a server entry point. Never re-export server code from a client-safe barrel.
7. Use relative imports inside a feature and `@/features/...` imports between features. Do not import another feature's private folders.
8. Only import from a feature's public `index.ts` (or its explicit `server.ts`) outside that feature.

## Target layout

```text
src/
├─ app/
│  ├─ (public)/
│  │  ├─ layout.tsx
│  │  ├─ page.tsx                         # Home
│  │  └─ products/
│  │     ├─ page.tsx
│  │     └─ [slug]/page.tsx
│  ├─ (dashboard)/
│  │  ├─ layout.tsx                       # Auth/session guard + dashboard shell
│  │  ├─ dashboard/page.tsx
│  │  ├─ products/page.tsx
│  │  └─ products/[productId]/page.tsx
│  ├─ api/
│  │  └─ webhooks/provider/route.ts
│  ├─ layout.tsx                          # HTML, fonts, global providers
│  ├─ globals.css
│  ├─ not-found.tsx
│  └─ sitemap.ts
├─ features/
│  ├─ products/
│  │  ├─ components/
│  │  │  ├─ product-card.tsx
│  │  │  └─ product-form.tsx
│  │  ├─ hooks/
│  │  │  └─ use-product-filters.ts
│  │  ├─ schemas/
│  │  │  └─ product.schema.ts
│  │  ├─ types/
│  │  │  └─ product.types.ts
│  │  ├─ views/
│  │  │  ├─ product-catalogue-view.tsx
│  │  │  ├─ product-detail-view.tsx
│  │  │  └─ dashboard-products-view.tsx
│  │  ├─ server/
│  │  │  ├─ product.repository.ts
│  │  │  ├─ product.service.ts
│  │  │  └─ product.actions.ts
│  │  ├─ index.ts                         # Client-safe/public feature API
│  │  └─ server.ts                        # Server-only public feature API
│  ├─ auth/
│  └─ dashboard/
├─ components/                             # Truly cross-domain, reusable UI only
│  └─ ui/
├─ lib/                                    # Infrastructure: db, env, auth client, utils
│  ├─ db.ts
│  └─ utils.ts
└─ styles/
```

Route groups do **not** appear in URLs. In this layout, `/products` is public and `/dashboard/products` is dashboard-only. Use a route group for organization and shared layouts, not to alter a URL.

## Feature anatomy

Each feature owns the code that changes for that business capability.

| Folder        | Owns                                                    | Notes                                                                             |
| ------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `components/` | Small, reusable feature UI                              | May be server or client components. Mark only client files with `'use client'`.   |
| `hooks/`      | Browser/react hooks                                     | Client-only by nature; do not export them from server entry points.               |
| `views/`      | Route-sized compositions                                | Good home for `ProductsPageView`, forms, empty states, and feature orchestration. |
| `schemas/`    | Zod/Valibot validation schemas and inferred input types | Validate at system boundaries.                                                    |
| `types/`      | Domain-facing TypeScript contracts                      | Avoid duplicating database/infrastructure types unless deliberately mapped.       |
| `server/`     | Repositories, services, server actions, queries         | Must be server-only.                                                              |
| `index.ts`    | Stable, client-safe public API                          | No database, actions, Node APIs, or server-only modules.                          |
| `server.ts`   | Stable, server-only public API                          | May export service functions and server actions.                                  |

Keep implementation-only helpers next to the code that uses them. Create `shared/` inside a feature only when at least two pieces of that feature use it.

## Safe barrel exports

Barrels are an API boundary, not an automatic re-export of every file. Export only intentional, stable symbols; use named exports; avoid `export *`.

### Client-safe feature entry point

`src/features/products/index.ts`

```ts
// Components safe to import from client or server components.
export { ProductCard } from "./components/product-card";
export { ProductForm } from "./components/product-form";

// Views may be used by thin app routes.
export { ProductCatalogueView } from "./views/product-catalogue-view";
export { ProductDetailView } from "./views/product-detail-view";
export { DashboardProductsView } from "./views/dashboard-products-view";

// Hook exports are allowed here only when they are deliberately public.
export { useProductFilters } from "./hooks/use-product-filters";

// `export type` guarantees no runtime dependency is introduced.
export type {
  Product,
  ProductStatus,
  ProductSummary,
} from "./types/product.types";
export type { ProductInput } from "./schemas/product.schema";
export { productSchema } from "./schemas/product.schema";
```

### Server-only feature entry point

`src/features/products/server.ts`

```ts
import "server-only";

export { getProductBySlug, listPublicProducts } from "./server/product.service";
export { getDashboardProducts, saveProduct } from "./server/product.service";
export {
  createProductAction,
  updateProductAction,
} from "./server/product.actions";
```

Every module within `features/products/server/` should also begin with `import 'server-only';` when it could otherwise be accidentally imported by client code.

### What never belongs in `index.ts`

- database clients, ORM queries, repositories, or service implementations;
- server actions and anything importing `'server-only'`;
- secrets, environment access, Node-only libraries, or SDK credentials;
- broad `export *` statements; and
- deeply private components/helpers that consumers should not couple to.

This split makes imports self-documenting:

```ts
import { ProductCard, type Product } from "@/features/products";
import { getProductBySlug } from "@/features/products/server";
```

## Thin route examples

### Public page

`src/app/(public)/products/[slug]/page.tsx`

```tsx
import { ProductDetailView } from "@/features/products";
import { getProductBySlug } from "@/features/products/server";
import { notFound } from "next/navigation";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return <ProductDetailView product={product} />;
}
```

### Dashboard page

`src/app/(dashboard)/products/page.tsx`

```tsx
import { DashboardProductsView } from "@/features/products";
import { getDashboardProducts } from "@/features/products/server";

export const metadata = { title: "Products" };

export default async function DashboardProductsPage() {
  const products = await getDashboardProducts();
  return <DashboardProductsView products={products} />;
}
```

The dashboard layout owns access control and chrome so individual dashboard pages do not repeat it.

`src/app/(dashboard)/layout.tsx`

```tsx
import { requireUser } from "@/features/auth/server";
import { DashboardShell } from "@/features/dashboard";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
```

## Validation and types

Use a schema at request/form/action boundaries, then derive its input type rather than maintaining a parallel input interface.

`src/features/products/schemas/product.schema.ts`

```ts
import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(3).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
  status: z.enum(["draft", "active"]),
});

export type ProductInput = z.infer<typeof productSchema>;
```

Map persistence records to domain/UI types in a server service when their shape should not leak outside the feature. Components should receive the smallest data shape they need.

## Naming and import conventions

- Directories: `kebab-case` (`product-catalogue`, `order-history`).
- Files: `kebab-case` with a role suffix when helpful (`product-card.tsx`, `product.service.ts`, `product.schema.ts`).
- React components and types: `PascalCase` (`ProductCard`, `ProductStatus`).
- Functions/hooks: `camelCase`, with hooks beginning `use` (`getProductBySlug`, `useProductFilters`).
- Feature names: plural domain nouns where natural (`products`, `orders`, `users`).
- Use `@/` aliases for cross-feature and app imports; use `./` and `../` for local feature internals.
- A feature must not reach into another feature with paths such as `@/features/products/server/product.repository`. Use the published API instead.
- Avoid circular feature dependencies. If two features genuinely share domain code, extract a small third feature or a framework-neutral module deliberately.

## Migration plan

Use this incremental process on an existing app; do not rewrite the entire codebase at once.

1. Inventory routes and group them into public and dashboard surfaces. Add `(public)` and `(dashboard)` layouts without changing URLs.
2. Pick one high-value domain, such as `products`, and create `src/features/products` with its public `index.ts` and server-only `server.ts` first.
3. Move route-specific UI into `views/`, reusable domain UI into `components/`, browser logic into `hooks/`, and input validation into `schemas/`.
4. Move data queries, actions, and repository code into `server/`. Add `import 'server-only'` to every server implementation and the server entry point.
5. Update its route files so they contain only route concerns and import through the feature boundary.
6. Replace old deep imports with `@/features/products` or `@/features/products/server`.
7. Run type checks, tests, linting, and a production build. Exercise both a public product URL and an authenticated dashboard URL.
8. Repeat feature by feature. Remove the legacy files only after all imports have been migrated.

During migration, allow a temporary compatibility re-export only at the old public location, add a removal note, and never use it to expose server code to clients.

## Acceptance checklist

- [ ] Public pages and dashboard pages live under distinct route groups with appropriate layouts.
- [ ] URLs remain intentional; route group names do not appear in the URL.
- [ ] Every implemented business capability has a feature folder with an explicit public API.
- [ ] Each feature has a narrow, named-export `index.ts`; it uses no `export *`.
- [ ] Server code is in `server/` and exposed only through `<feature>/server.ts`.
- [ ] Server entry points and server implementations use `import 'server-only'`.
- [ ] No client component imports a server entry point, server action, database client, or secret.
- [ ] Route files are thin and do not contain domain queries, forms, or business rules.
- [ ] Feature-specific components, hooks, schemas, and types are co-located with their feature.
- [ ] Cross-feature imports use only a feature's published public API.
- [ ] Schemas validate external input and provide inferred input types where appropriate.
- [ ] Client boundaries are minimal and deliberate.
- [ ] Type checking, linting, tests, and `next build` succeed.
