# Next.js Routing and Route Composition

## Scope

Use this reference when adding or moving a page, layout, loading state, error
boundary, or route handler in `apps/web/src/app`.

## Rules

- Use the App Router under `src/app`.
- The application keeps locale-aware routes below `src/app/[locale]`.
- Use `(public)` and `(dashboard)` route groups to organize URL-independent
  areas and share layouts. A route-group name never appears in a URL.
- Keep `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, and `route.ts`
  thin. They select a view, await route data, fetch via a feature's published
  server API, and define metadata or Next.js boundaries.
- Public and dashboard route files must not contain domain queries, large forms,
  or business rules.

## Intended shape

```text
src/app/[locale]/
├─ (public)/
│  ├─ layout.tsx
│  ├─ page.tsx
│  └─ products/[slug]/page.tsx
├─ (dashboard)/
│  ├─ layout.tsx
│  └─ dashboard/products/page.tsx
└─ api/webhooks/provider/route.ts
```

For example, `app/[locale]/(public)/products/page.tsx` maps to
`/:locale/products`, not `/:locale/public/products`.

## Public route example

```tsx
import { ProductDetailView } from "@/features/products";
import { getProductBySlug } from "@/features/products/server";
import { notFound } from "next/navigation";

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return <ProductDetailView product={product} />;
}
```

## Dashboard route and layout example

The dashboard layout owns the access guard and dashboard chrome; individual
pages should not repeat them.

```tsx
import { DashboardProductsView } from "@/features/products";
import { getDashboardProducts } from "@/features/products/server";

export const metadata = { title: "Products" };

export default async function DashboardProductsPage() {
  const products = await getDashboardProducts();
  return <DashboardProductsView products={products} />;
}
```

```tsx
import { requireUser } from "@/features/auth/server";
import { DashboardShell } from "@/features/dashboard";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
```

## Loading and error boundaries

Use `loading.tsx` and `error.tsx` for route-level boundaries. Feature UI owns
the actual skeleton, retry panel, and empty state.

```tsx
// loading.tsx
export default function Loading() {
  return <ProductCatalogueSkeleton />;
}
```

```tsx
// error.tsx
"use client";

export default function ProductsError({ reset }: { reset: () => void }) {
  return <RetryPanel onRetry={reset} />;
}
```

An `error.tsx` client boundary does not require its page or feature view to be
a client component.

## Route handler example

Keep a route handler transport-focused. Domain behavior, input validation, and
provider signature verification belong in the server feature.

```ts
import { processProviderWebhook } from "@/features/payments/server";

export async function POST(request: Request) {
  const signature = request.headers.get("provider-signature");
  const payload = await request.text();

  await processProviderWebhook({ payload, signature });
  return new Response(null, { status: 204 });
}
```
