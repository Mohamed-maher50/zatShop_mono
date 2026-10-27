# Feature Boundaries and Server/Client Composition

## Scope

Use this reference when creating a feature, a component, a hook, a view, a
server service, or a feature export.

## Feature layout

```text
src/features/products/
├─ components/                    # Reusable products UI
├─ hooks/                         # Browser-only React hooks
├─ schemas/                       # Validation and inferred input types
├─ types/                         # Domain-facing contracts
├─ views/                         # Route-sized compositions
├─ index.ts                       # Client-safe public API
├─ server/                        # Server code and its index.ts
└─ server.ts                      # Compatibility entry point, when needed
```

Create a `shared/` directory only when at least two parts of the same feature
use a helper. Do not put feature-specific code in global `components`, `hooks`,
or `types` directories.

## Server versus client

| Need | Correct location |
| --- | --- |
| Database access, secret, privileged SDK, `cookies()` | Server Component, service, action, or route handler |
| `useState`, `useEffect`, DOM access, event handler | Smallest client component |
| Static presentation of fetched data | Server Component by default |
| Interactive form | Client form plus a validating server action |

Keep the client boundary low in the tree.

```tsx
// The view is server-side. ProductForm can be a client component.
export async function ProductEditView({ productId }: { productId: string }) {
  const product = await getDashboardProduct(productId);
  return <ProductForm product={product} />;
}
```

## Server implementation

Every server-only implementation and the `server/index.ts` entry point start
with `import "server-only"` when accidental client imports would be unsafe.
An existing `server.ts` compatibility entry point keeps the same guard.

```ts
// server/product.service.ts
import "server-only";

import { productRepository } from "./product.repository";
import type { Product } from "../types/product.types";

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const record = await productRepository.findBySlug(slug);
  return record ? mapProduct(record) : null;
}
```

Map persistence records to domain/UI contracts at the service boundary. Do not
leak database shapes unless that is an intentional contract.

## Safe feature APIs

Barrels define deliberate public APIs. Use named exports; never use `export *`.

```ts
// index.ts — safe for client or server consumers
export { ProductCard } from "./components/product-card";
export { ProductDetailView } from "./views/product-detail-view";
export { productSchema } from "./schemas/product.schema";
export type { Product, ProductSummary } from "./types/product.types";
```

```ts
// server/index.ts — server consumers only
import "server-only";

export { getProductBySlug, getDashboardProducts } from "./product.service";
export { createProductAction, updateProductAction } from "./product.actions";
```

Never export database clients, repositories, server actions, secrets,
environment access, Node APIs, or modules importing `server-only` from
`index.ts`.

Follow [module index rules](module-indexes.md) for complete client-safe exports
and directory entry points.

When adding, renaming, moving, or removing a component or route-sized view,
update the [component catalog](shared-components.md) in the same change.

## Import rules

Use relative imports inside a feature. Import across features only through the
published feature boundary.

```ts
// Allowed
import { ProductCard, type Product } from "@/features/products";
import { getProductBySlug } from "@/features/products/server";

// Not allowed: reaches into a private implementation
// import { productRepository } from "@/features/products/server/product.repository";
```

Avoid circular feature dependencies. Extract truly shared domain behavior into
a deliberate third feature or a framework-neutral module.
