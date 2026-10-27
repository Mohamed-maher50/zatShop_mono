# Validation, Server Actions, and Domain Types

## Scope

Use this reference when creating or changing a form, request payload, action,
webhook payload, or domain-facing type.

## Rules

- Validate at the system boundary: form submission, server action, route
  handler, webhook, or external API response.
- Define the schema once and infer its input type with `z.infer`.
- Treat action input as `unknown` until validated.
- Keep server actions with the owning feature under `server/`.
- Do not duplicate a schema with a hand-written input interface.

## Schema and action example

```ts
// schemas/product.schema.ts
import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(3).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/),
  status: z.enum(["draft", "active"]),
});

export type ProductInput = z.infer<typeof productSchema>;
```

```ts
// server/product.actions.ts
"use server";

import "server-only";

import { productSchema } from "../schemas/product.schema";
import { saveProduct } from "./product.service";

export async function createProductAction(input: unknown) {
  return saveProduct(productSchema.parse(input));
}
```

## Type boundaries

Use `types/` for stable domain-facing contracts, not a raw copy of every
persistence model. A service maps persistence or SDK data into the smaller
contract required by a view or another feature.

```ts
export type ProductSummary = {
  id: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
};
```

Validate untrusted data before mapping it into this contract.
