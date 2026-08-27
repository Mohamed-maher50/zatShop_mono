# Remaining TypeScript Migration Work

This file tracks the remaining `apps/api` migration work after the completed infrastructure, catalog, product/review, carts/coupons, and orders/Stripe phases.

Current validation baseline:

- `pnpm --filter @repo/api typecheck` passes.
- `pnpm --filter @repo/api lint` passes with existing warnings only.
- `pnpm --filter @repo/api test` passes.
- `pnpm --filter @repo/api build` passes.
- `pnpm turbo run build --filter=@repo/api` is currently blocked by the local Windows/Node toolchain error `spawn UNKNOWN` on Node `v25.9.0`.

## Completed phases

1. TypeScript infrastructure and runtime split
   - `app.ts`, `server.ts`, `serverless.ts`
   - typed environment access
   - package scripts, Jest config, Turborepo task setup
   - temporary `allowJs` enabled for incremental migration

2. Shared server infrastructure
   - database connection
   - global error middleware
   - image upload middleware
   - soft-delete middleware
   - validation middleware
   - `ApiError`
   - `ApiFeatures`
   - CRUD handler factory
   - SKU/email utilities

3. Validators
   - auth
   - users
   - categories
   - subcategories
   - brands
   - products
   - reviews
   - carts

4. Catalog domain
   - category model/controller/route
   - subcategory model/controller/route
   - brand model/controller/route

5. Products and reviews
   - product model/controller/route
   - review model/controller/route

6. Coupons and carts
   - coupon model/controller/route
   - cart model/controller/route/service

7. Orders and Stripe
   - order model/controller/route
   - cash orders
   - Stripe checkout session
   - Stripe webhook boundary

8. Phase A — Addresses and wishlists
   - address controller/route
   - wishlist controller/route

9. Phase B — Users and authentication
   - user model
   - auth controller/route
   - user controller/route

## Remaining phases

## Phase C — Seeder and dummy-data utilities

Files to convert:

- `apps/api/seed.js` → `seed.ts`
- `apps/api/utils/dummyData/seeder.js` → `seeder.ts`

Main concerns:

- Keep scripts package-local.
- Preserve existing import paths and execution behavior.
- Type file/data loading carefully.
- Avoid sync IO unless the current CLI script contract makes it the smallest safe migration step.
- Check whether package scripts need to call the compiled output or run TypeScript directly.

Validation after phase:

- `pnpm --filter @repo/api typecheck`
- `pnpm --filter @repo/api lint`
- `pnpm --filter @repo/api build`
- Run the seed script only if safe test data/environment targets are confirmed.

## Phase D — Integration test migration

Files to convert:

- `apps/api/test/api.integration.test.js` → `api.integration.test.ts`

Main concerns:

- Keep the contract tests exactly focused on existing API behavior.
- Type Supertest responses only where it improves safety.
- Keep isolated MongoDB test database behavior.
- Avoid broad test rewrites while runtime migration is still being finalized.

Validation after phase:

- `pnpm --filter @repo/api typecheck`
- `pnpm --filter @repo/api lint`
- `pnpm --filter @repo/api test`
- `pnpm --filter @repo/api build`

## Phase E — Final JavaScript cutover

Files/config to update:

- `apps/api/tsconfig.json`
- any remaining `.js` runtime source files under `apps/api`

Main concerns:

- Confirm `rg --files -g "*.js" apps/api` returns only intentional config/build artifacts, or none.
- Remove temporary `allowJs`.
- Confirm NodeNext `.js` import extensions remain in TypeScript source files.
- Confirm no runtime source depends on deleted JavaScript files.
- Re-run the full API verification suite.

Validation after phase:

- `pnpm --filter @repo/api typecheck`
- `pnpm --filter @repo/api lint`
- `pnpm --filter @repo/api test`
- `pnpm --filter @repo/api build`
- `pnpm turbo run build --filter=@repo/api` once the local Turbo/Node `spawn UNKNOWN` issue is fixed.

## Current remaining JavaScript inventory

As of the latest migration pass, the expected remaining JavaScript files are:

- `apps/api/seed.js`
- `apps/api/utils/dummyData/seeder.js`
- `apps/api/test/api.integration.test.js`

Recommended next phase: Phase C — Seeder and dummy-data utilities.
