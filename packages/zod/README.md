# `@repo/zod`

Shared Zod schemas for every application in the monorepo.

## Structure

```text
src/
  shared/             # Reusable validation constants, patterns, schemas, and types
  brand/              # Brand-specific schemas and inferred types
  category/           # Category-specific schemas and inferred types
  coupon/             # Coupon-specific schemas and inferred types
  subcategory/        # Subcategory-specific schemas and inferred types
  review/             # Review-specific schemas and inferred types
  cart/               # Cart-specific schemas and inferred types
  product/            # Product-specific schemas and inferred types
  user/               # User-specific schemas and inferred types
  auth/               # Authentication-specific schemas and inferred types
  order/              # Order-specific schemas and inferred types
```

Each entity owns a `<entity>.schema.ts` and `<entity>.types.ts` file. New entity
schemas should compose the exports from `shared/` instead of duplicating ID, URL,
file-upload, or regular-expression validation.

## Usage

```ts
import { brandSchema, type BrandFormValues } from "@repo/zod";
```
