# API TypeScript Structure

This document defines the target file structure for the API. The main goal is
to keep TypeScript types separate from runtime logic while keeping related code
close together.

## Recommended structure

Use a **feature-first** structure. Each business feature owns its controller,
service, model, validation, routes, and types.

```text
apps/api/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   ├── modules/
│   │   ├── cart/
│   │   │   ├── cart.controller.ts
│   │   │   ├── cart.model.ts
│   │   │   ├── cart.repository.ts
│   │   │   ├── cart.route.ts
│   │   │   ├── cart.service.ts
│   │   │   ├── cart.types.ts
│   │   │   ├── cart.validator.ts
│   │   │   └── index.ts
│   │   ├── product/
│   │   │   ├── product.controller.ts
│   │   │   ├── product.model.ts
│   │   │   ├── product.repository.ts
│   │   │   ├── product.route.ts
│   │   │   ├── product.service.ts
│   │   │   ├── product.types.ts
│   │   │   ├── product.validator.ts
│   │   │   └── index.ts
│   │   └── order/
│   │       └── ...
│   ├── shared/
│   │   ├── errors/
│   │   ├── middleware/
│   │   ├── types/
│   │   └── utils/
│   └── types/
│       └── express.d.ts
├── test/
├── package.json
└── tsconfig.json
```

`repository` files are optional. Add one when database queries become complex
or need to be reused. Do not create empty layers only to match the tree.

## File responsibilities

| File              | Responsibility                                                                    |
| ----------------- | --------------------------------------------------------------------------------- |
| `*.types.ts`      | Interfaces, unions, DTOs, request params, response shapes, and document types     |
| `*.model.ts`      | Mongoose schemas, hooks, virtuals, and model creation                             |
| `*.controller.ts` | Translate HTTP requests into service calls and return HTTP responses              |
| `*.service.ts`    | Business rules and use cases; must not depend on Express request/response objects |
| `*.repository.ts` | Database reads and writes only                                                    |
| `*.schema.ts`     | Reusable Zod schemas for client-side form and API input validation                |
| `*.route.ts`      | Express router definitions and middleware composition                             |
| `index.ts`        | The feature's small public API; no business logic                                 |

## Type placement rules

1. Put named domain and transport types in the feature's `*.types.ts` file.
2. Keep global declarations such as Express `Request.user` in
   `src/types/express.d.ts`.
3. Put a type in `shared/types/` only when multiple unrelated features use it.
4. Runtime schemas are values, not types. Keep Mongoose schemas and validation
   schemas in `*.model.ts` or `*.validator.ts`.
5. Prefer `interface` for object shapes and `type` for unions, intersections,
   mapped types, and aliases.
6. Use `import type` for every type-only import. This API uses NodeNext, so local
   imports retain the `.js` extension.
7. Avoid `any` and `object`. Use an exact interface, a generic, or
   `Record<PropertyKey, unknown>`.
8. Let TypeScript infer short internal values. A separate named type is useful
   when it describes a contract, is reused, or makes a boundary clearer.
9. A feature type file may import external types or another feature's public
   types with `import type`, but it must not import controllers, services,
   routes, or runtime models.
10. Do not expose Mongoose documents as API responses. Define response DTOs so
    persistence changes do not silently change the HTTP contract.

## Example: cart types

```ts
// modules/cart/cart.types.ts
import type { HydratedDocument, Types } from "mongoose";

import type { ProductVariant } from "../product/product.types.js";

export interface AddProductToCartBody {
  productId: string;
  quantity: number;
  variantSku: string;
}

export interface CartSkuParams {
  sku: string;
}

export interface CartItem {
  price: number;
  product: Types.ObjectId;
  quantity: number;
  variantSku: string;
}

export interface CartEntity {
  items: CartItem[];
  user: Types.ObjectId;
}

export type CartDocument = HydratedDocument<CartEntity>;

export type PopulatedCartItem = Omit<CartItem, "product"> & {
  product: Pick<ProductVariant, "sku" | "stock">;
};
```

The controller imports only the contracts it needs:

```ts
// modules/cart/cart.controller.ts
import type { RequestHandler } from "express";

import type { AddProductToCartBody, CartSkuParams } from "./cart.types.js";
import { addProductToCart } from "./cart.service.js";

export const addCartItem: RequestHandler<
  Record<string, never>,
  unknown,
  AddProductToCartBody
> = async (req, res) => {
  const cart = await addProductToCart(req.user!._id, req.body);
  res.status(200).json({ data: cart, status: "success" });
};

export const removeCartItem: RequestHandler<CartSkuParams> = async (
  req,
  res,
) => {
  // Delegate the use case to the service.
};
```

The service receives plain values instead of Express objects:

```ts
// modules/cart/cart.service.ts
import type { Types } from "mongoose";

import type { AddProductToCartBody, CartDocument } from "./cart.types.js";

export const addProductToCart = async (
  userId: Types.ObjectId,
  input: AddProductToCartBody,
): Promise<CartDocument> => {
  // Apply stock and cart business rules here.
};
```

## Dependency direction

Keep dependencies moving in one direction:

```text
route -> validator -> controller -> service -> repository/model
                              \-> types <-/
```

- Models and repositories must never import controllers or routes.
- Services must not import Express `Request`, `Response`, or `NextFunction`.
- Controllers should not contain stock, pricing, payment, or persistence rules.
- Shared code must not import a feature module. Feature modules may import shared
  code.

## Naming conventions

Use lowercase feature names and dot-suffixed filenames:

```text
cart.controller.ts
cart.model.ts
cart.route.ts
cart.service.ts
cart.types.ts
cart.validator.ts
```

Use descriptive type suffixes:

- `Entity` for the persistence shape, such as `ProductEntity`.
- `Document` for a hydrated Mongoose document, such as `ProductDocument`.
- `Body`, `Params`, and `Query` for HTTP input contracts.
- `Response` or `Dto` for public output contracts.
- `Input` and `Result` for service boundaries.

Avoid vague names such as `Data`, `Info`, `Obj`, or `IProduct`.

## Public feature exports

Keep each feature's `index.ts` small and explicit:

```ts
export { cartRouter } from "./cart.route.js";
export type { CartEntity, CartItem } from "./cart.types.js";
```

Do not create a global barrel that exports every internal file. Large barrels
hide dependencies and make circular imports easier to introduce.

## Migration from the current layout

Move one feature at a time so existing work stays reviewable:

1. Create `src/modules/<feature>/` and its `*.types.ts` file.
2. Move named interfaces and type aliases out of the feature's controller,
   model, and validator.
3. Move the runtime files and update imports with `.js` extensions.
4. Extract business logic from the controller into `*.service.ts`.
5. Add a repository only if queries need a separate boundary.
6. Run `pnpm --filter @repo/api typecheck` after each feature.
7. Move shared code only after a second unrelated feature needs it.

Suggested first migrations:

```text
controllers/cartController.ts       -> src/modules/cart/cart.controller.ts
models/cartModel.ts                 -> src/modules/cart/cart.model.ts
routes/cartRoute.ts                 -> src/modules/cart/cart.route.ts
packages/zod/src/cart/           -> shared Cart request schemas and types
cart interfaces and aliases         -> src/modules/cart/cart.types.ts

controllers/productController.ts    -> src/modules/product/product.controller.ts
models/productModel.ts              -> src/modules/product/product.model.ts
routes/productRoute.ts              -> src/modules/product/product.route.ts
packages/zod/src/product/         -> shared Product request schemas and types
product interfaces and aliases      -> src/modules/product/product.types.ts
```

The target is clear module ownership and explicit boundaries, not the largest
possible number of files.
