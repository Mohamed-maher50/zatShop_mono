# ZatShop API implementation plan

This file is the source of truth for backend work. It is intentionally explicit
so an agent with limited repository context can complete one task safely without
inventing architecture, changing unrelated behavior, or leaving a half-built
feature behind.

Do not treat this document as permission to implement every item at once. Work
in the phase order below, keep each change small, and satisfy the definition of
done for one task before starting another.

## Product decisions already approved

These decisions are fixed for the first release unless the user explicitly
changes them:

- The store serves Egypt only.
- The storefront language is Arabic and its direction is RTL.
- The currency is Egyptian pounds (`EGP`).
- ZatShop is the only seller; this is not a multi-vendor marketplace.
- Authentication is required before a customer can create or use a cart.
- The first release accepts cash on delivery only.
- Delivery fees vary by governorate.
- A configurable order threshold grants free delivery.
- Phase-one catalog scope is beauty/personal-care and household-cleaning goods.
- Kitchen, homeware, electrical appliances, and bridal preparation are later
  phases.
- Brands have public landing pages and are also available as product filters.
- The storefront uses a mega menu and predictive search suggestions.
- Launch promotions are limited to product sale prices, percentage coupons,
  and free delivery.
- The storefront must display many products without sacrificing readability.

Do not reintroduce card payments, guest carts, sellers, marketplace commissions,
bundles, flash sales, or buy-one-get-one logic in release-one work.

## Current backend capability map

| Area              | Available now                                                                               | Important limitation                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Authentication    | Email/password, Google sign-in, JWT, password reset by email code, user/manager/admin roles | Signup does not verify email or phone ownership                                                                |
| Customers         | Profile management, Egyptian phone validation, saved addresses, wishlist                    | No verified-phone state or customer communication preferences                                                  |
| Catalog           | Categories, one subcategory level, brands                                                   | The planned catalog needs deeper category nesting                                                              |
| Products          | Images, price, sale price, stock, sold quantity, free-shipping flag, ratings                | No category-specific specifications, ingredients, usage, warnings, or SEO fields                               |
| Product discovery | Filtering, sorting, pagination, title/description keyword search                            | No autocomplete endpoint, Arabic normalization, brand/category suggestions, or typo tolerance                  |
| Cart              | Authenticated persistent cart, quantity updates, removal, stock cap, coupon application     | No explicit coupon removal and no configurable maximum quantity                                                |
| Promotions        | Percentage coupon with active flag and expiry; per-variant sale price                       | No scheduled campaigns or targeting, which are intentionally out of release-one scope                          |
| Orders            | Cash and Stripe order paths, order list/detail, stock reservation, paid/delivered flags     | Release one is cash-only; lifecycle, ownership, cancellation, delivery pricing, and idempotency are incomplete |
| Shipping          | Shipping address snapshot on the order                                                      | Delivery price is hard-coded to zero; no zones, quote endpoint, SLA, or coverage rules                         |
| Reviews           | One review per user/product, edit/delete ownership, aggregate rating update                 | No delivered-purchase verification, moderation, or review media                                                |
| Loyalty           | Balance and transaction models; pending points are created for a cash order                 | No balance/transaction endpoints, activation, redemption, expiry worker, or complete reversal flow             |
| Support           | Public contact form and admin open/closed state                                             | No attachment, notification, assignment, or customer-visible ticket history                                    |
| Media             | Product/category/brand upload utilities                                                     | Storage and URL rules are inconsistent across resources                                                        |
| Notifications     | Password reset email                                                                        | No order confirmation or order-status notifications                                                            |

## Launch gap register

Cash checkout refactor (`ORD-02`, `SHP-02`, October 2026): at the user's
request, `createCashOrder` keeps the complete checkout logic in the controller.
It validates cart ownership, quantities, city/governorate association and the
existing governorate `shappingPrice`, then writes inventory, order and cart
changes in one transaction. MongoDB must run as a replica set or sharded cluster.
The HTTP envelope remains `{ status: "success", data: order }` with populated
address references. This slice does not introduce an idempotency key, delivery
threshold policy, or a new tax policy; the existing zero tax is retained.
Checks and the remaining launch tasks below are tracked separately.

Priorities have the following meaning:

- **P0**: security or data-integrity blocker; complete before feature work.
- **P1**: required for the approved release-one customer journey.
- **P2**: required for the approved catalog and discovery experience.
- **P3**: valuable follow-up or dependent on an unresolved product decision.

| ID       | Priority | Owner                  | Gap                                                               | Required result                                                                               |
| -------- | -------- | ---------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `SEC-01` | P0       | shared/auth            | Unprotected category and brand bulk-delete endpoints              | Remove the endpoints or require an explicit admin-only policy; add denial tests               |
| `SEC-02` | P0       | auth/customers         | Public password-change-by-user-id endpoint                        | Remove it from the public contract; keep authenticated self-service password change           |
| `SEC-03` | P0       | orders                 | Paid/delivered mutations lack role restrictions                   | Only admin/manager may execute valid transitions                                              |
| `SEC-04` | P0       | orders                 | A customer can request an order by ID without an ownership guard  | Customers may read only their own orders; admin/manager may read all                          |
| `SEC-05` | P0       | customers              | Delete-account handler writes `isDeleted: false`                  | Soft deletion must write `true`, invalidate access, and be regression tested                  |
| `SEC-06` | P0       | auth/shared            | Auth and public mutation endpoints lack a documented abuse policy | Add focused rate limits and generic password-reset responses                                  |
| `ORD-01` | P1       | orders                 | Order has only paid/delivered booleans                            | Add an explicit order state machine and status history                                        |
| `ORD-02` | P1       | orders                 | Repeated cash-order requests can create race conditions           | Add idempotency and transactional/compensating integrity tests                                |
| `ORD-03` | P1       | orders/products        | Cancellation and stock restoration do not exist                   | Add policy-controlled cancellation and restore reserved stock exactly once                    |
| `SHP-01` | P1       | shipping               | Shipping is always zero                                           | Add configurable governorate zones, fees, free threshold, active state, and delivery estimate |
| `SHP-02` | P1       | shipping/orders        | Client could present totals that differ from server totals        | Calculate and snapshot delivery entirely on the server during order creation                  |
| `NTF-01` | P1       | notifications/orders   | No order messages                                                 | Provide an order-created notification boundary and a status-change notification boundary      |
| `CAT-01` | P2       | catalog                | Only Category -> Subcategory is supported                         | Support an arbitrary-depth category tree or at least three levels without another model       |
| `PRD-01` | P2       | products/catalog       | Product data is too generic for beauty and cleaning               | Add validated category-driven specifications                                                  |
| `BRD-01` | P2       | catalog                | Brand data is only name, slug, and image                          | Add description, optional hero image, active/featured state, and SEO metadata                 |
| `SRC-01` | P2       | search                 | Search covers only product title and description                  | Add Arabic-aware suggestions across products, brands, and categories                          |
| `SRC-02` | P2       | search                 | Search behavior has no performance contract                       | Add indexes, limits, deterministic ranking, and latency-focused integration tests             |
| `MER-01` | P2       | merchandising          | Homepage content is hard-coded or inferred                        | Add configurable homepage sections and curated product/category/brand references              |
| `REV-01` | P2       | reviews/orders         | Any authenticated user can review any product                     | Require a delivered order containing the product and mark the review verified                 |
| `REV-02` | P3       | reviews                | No moderation or media                                            | Implement only after the review-media decision is approved                                    |
| `STK-01` | P3       | products/notifications | No back-in-stock subscription                                     | Implement only after the out-of-stock decision is approved                                    |
| `LOY-01` | P3       | loyalty/orders         | Loyalty exists but is incomplete                                  | Disable behind a feature flag or finish all lifecycle operations before exposing it           |

## Security blockers in the current code

Agents must treat these as defects, not as intentional product behavior:

1. `DELETE /api/v1/categories` can delete all categories without authorization.
2. `DELETE /api/v1/brands` can delete all brands without authorization.
3. `PUT /api/v1/users/change-password/:id` has no authentication middleware.
4. `PATCH /api/v1/orders/:id/pay` has authentication but no role restriction.
5. `PATCH /api/v1/orders/:id/deliver` has authentication but no role restriction.
6. `GET /api/v1/orders/:id` does not enforce customer ownership.
7. The delete-current-user controller sets `isDeleted` to `false`.
8. Password-reset responses expose whether an email exists.
9. Google authentication must reject a payload whose email is absent or not
   verified.

Security work must be isolated from unrelated refactors and covered by tests
that prove unauthorized requests are rejected.

## Target module ownership

Use these business boundaries. A route filename is not automatically a module.

| Module          | Owns                                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| `auth`          | Credentials, JWTs, Google identity, password reset, authentication and role guards |
| `customers`     | Profile, saved addresses, wishlist, phone-verification state, account deletion     |
| `catalog`       | Category tree and brands                                                           |
| `products`      | Products, stock, specifications, media references, prices                          |
| `search`        | Cross-domain read model and predictive suggestions                                 |
| `cart`          | Authenticated cart and cart items                                                  |
| `promotions`    | Coupons and validation of supported discount rules                                 |
| `shipping`      | Governorate zones, fees, free-delivery threshold, delivery estimates, quotes       |
| `orders`        | COD checkout, order snapshot, state machine, cancellation, status history          |
| `reviews`       | Verified reviews, ratings, ownership, moderation if approved                       |
| `loyalty`       | Points balance, transactions, activation, redemption, expiry, reversal             |
| `support`       | Contact requests and internal support status                                       |
| `merchandising` | Homepage sections, banners, curated collections, featured entities                 |
| `notifications` | Provider-neutral email/SMS/WhatsApp interfaces and delivery records                |

Media upload, errors, validation middleware, logging, i18n, database setup, and
request context are shared infrastructure rather than business modules.

### Allowed dependency direction

```text
auth ---------> customers
products -----> catalog
search -------> products + catalog
cart ---------> customers + products + promotions
orders -------> customers + cart + products + shipping
reviews ------> customers + products + orders
loyalty ------> customers + orders
merchandising -> catalog + products
notifications -> consumes public domain events; business modules do not import a provider
```

Do not create dependency cycles. Import another module through its small public
`index.ts` API or through explicit service interfaces; never reach into another
module's controller, route, or private repository.

## Target directory structure

The repository is migrating incrementally from the current flat structure. Do
not move every feature in one change.

```text
apps/api/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── customers/
│   │   ├── catalog/
│   │   ├── products/
│   │   ├── search/
│   │   ├── cart/
│   │   ├── promotions/
│   │   ├── shipping/
│   │   ├── orders/
│   │   ├── reviews/
│   │   ├── loyalty/
│   │   ├── support/
│   │   ├── merchandising/
│   │   └── notifications/
│   ├── shared/
│   │   ├── database/
│   │   ├── errors/
│   │   ├── events/
│   │   ├── i18n/
│   │   ├── logging/
│   │   ├── media/
│   │   ├── middleware/
│   │   ├── request-context/
│   │   ├── testing/
│   │   ├── types/
│   │   └── utils/
│   └── types/
│       └── express.d.ts
├── test/
└── migrations/

packages/zod/src/
├── auth/
├── customer/
├── catalog/
├── product/
├── search/
├── cart/
├── promotion/
├── shipping/
├── order/
├── review/
└── shared/
```

Each business module should normally contain:

```text
<module>/
├── <module>.controller.ts
├── <module>.model.ts
├── <module>.route.ts
├── <module>.service.ts
├── <module>.types.ts
├── <module>.validator.ts
├── <module>.repository.ts    # only when queries are complex or reused
├── <module>.events.ts        # only when the module publishes events
├── <module>.test.ts
└── index.ts
```

Do not create empty repository, event, or adapter files merely to match the
diagram.

## Layer responsibilities

```text
route -> validator -> controller -> service -> repository/model
                              \-> types <-/
```

- **Routes** define paths, validation, authentication, authorization, and
  middleware order. A protected route must show its policy explicitly.
- **Validators** parse untrusted transport input and return typed values.
- **Controllers** translate HTTP input/output only. They must not implement
  pricing, stock, shipping, loyalty, or order-transition rules.
- **Services** own use cases and business invariants. They must not accept
  Express `Request` or `Response` objects.
- **Repositories/models** own persistence details only.
- **Events** contain stable domain facts such as `OrderCreated` or
  `OrderStatusChanged`; they must not contain Express or provider objects.
- **Types** describe explicit module contracts. Public DTOs must not be
  Mongoose documents.

## API and data rules

1. Keep release-one endpoints under `/api/v1`.
2. Validate every body, path parameter, and important query with Zod.
3. Put schemas shared with the web or board apps in `packages/zod`.
4. Keep internal service-only validation inside the owning API module.
5. Never accept product price, discount, delivery fee, order total, role, user
   ID, stock result, or loyalty amount from the client as authoritative.
6. Recalculate cart, discount, shipping, and order totals on the server.
7. Snapshot product title, unit price, discount,
   delivery fee, and shipping address into the order.
8. Use UTC dates internally and serialize ISO-8601 dates.
9. Normalize Egyptian phone numbers to one canonical form before persistence.
10. Keep the existing monetary representation during feature work; do not mix
    a money-storage migration into shipping or order tasks. Round totals on the
    server and add money edge-case tests.
11. Use translation keys for customer-visible API errors. Do not add new
    English-only business errors.
12. Keep list responses paginated and capped. Never return an unbounded product,
    order, user, review, or search collection.
13. Add indexes for actual query patterns and document why each index exists.
14. Never expose password hashes, reset codes, internal soft-delete flags,
    provider secrets, or raw error stacks.
15. Update `openapi.yaml` in the same change that creates or modifies an API
    contract.

## Authorization and ownership rules

Authentication answers who the caller is. Authorization answers whether that
caller may perform this exact action. Every protected service must enforce both.

- Customers may read and mutate only their own profile, addresses, wishlist,
  cart, orders, cancellations, reviews, and loyalty data.
- Managers may manage catalog, products, promotions, fulfillment, support, and
  merchandising only where a route explicitly allows `manager`.
- Admins may manage users and configuration, but destructive bulk operations
  are still prohibited by default.
- A route is public only when the route file labels it public and its test proves
  that no sensitive data is returned.
- Never use an ID from the URL alone to authorize access. Query by both resource
  ID and owner ID, or run an explicit policy guard.
- Never rely only on UI visibility to protect an action.
- Status transitions must be checked against an allow-list; arbitrary status
  assignment is prohibited.

## Required release-one contracts

The exact response envelope should follow existing project conventions unless
a separately approved API-versioning task changes it.

### Shipping

Proposed endpoints:

```text
GET  /api/v1/shipping/zones
POST /api/v1/shipping/quote
GET  /api/v1/admin/shipping/zones
POST /api/v1/admin/shipping/zones
PUT  /api/v1/admin/shipping/zones/:id
```

A shipping zone must include:

- Arabic governorate name and stable code.
- Delivery fee.
- Free-delivery threshold or an explicit inherit-global setting.
- Minimum and maximum estimated delivery days.
- Active/unsupported state.
- Timestamps and the administrator who last changed it when practical.

The quote input contains the governorate and authoritative cart ID. The service
loads the cart and active zone, calculates the result server-side, and returns
the subtotal, discount, delivery fee, free-delivery remainder, and final total.

### COD order lifecycle

Use a single explicit status field instead of deriving fulfillment from several
unrelated booleans. The initial proposal is:

```text
pending -> confirmed -> processing -> shipped -> out_for_delivery -> delivered
   |           |            |
   +-----------+------------+-> cancelled
delivered -> return_requested -> returned
```

The final transition and cancellation policy remain a product decision. Until
that decision is approved, implement the model and service in a way that can
enforce a configurable transition table.

Every transition records:

- Previous status and new status.
- Timestamp.
- Actor ID and actor role.
- Optional Arabic reason code and note.

Order creation must:

1. Authenticate the customer.
2. Load the customer's cart.
3. Revalidate every product.
4. Revalidate stock atomically.
5. Recalculate sale prices and coupon eligibility.
6. Request a server-side shipping quote.
7. Calculate the final total.
8. Create the order exactly once using an idempotency key.
9. Reserve/decrement inventory exactly once.
10. Clear the cart only after the order is durable.
11. Publish `OrderCreated` after persistence succeeds.

### Nested catalog

Do not add a third model such as `SubSubCategory`. Migrate toward one category
tree model with `parent`, `ancestors`, `depth`, and stable slug/path fields.

Provide a compatibility plan for existing category and subcategory endpoints.
The migration must preserve product relations and include a rollback strategy.

### Product specifications

Common product data should support:

- Short and full description.
- Brand and category path.
- Country of origin.
- Package size and unit.
- Usage instructions.
- Safety warnings.
- Ingredients or material composition when applicable.
- SEO title and description.
- Search aliases in Arabic and English.

Beauty filter definitions may include skin type, hair type, concern, finish,
form, shade family, and size. Cleaning definitions may include surface type,
scent, form, usage area, concentration, and package size. Definitions belong to
the category; values belong to the product.

### Predictive search

Proposed endpoint:

```text
GET /api/v1/search/suggestions?q=<query>&limit=6
```

The endpoint returns separate typed arrays for products, brands, categories,
and query suggestions. Requirements:

- Do nothing for an empty query and require at least two useful characters.
- Cap results; never return the full collection.
- Normalize Arabic letter variants, whitespace, punctuation, and Arabic/Latin
  digit forms without corrupting the original stored name.
- Search approved aliases for Arabic and English brand spelling.
- Exclude deleted, inactive, or unavailable-to-publish entities.
- Rank exact prefix matches before token matches and popularity signals.
- Return only fields needed by the suggestion UI.
- Keep a full product-results query for the existing product listing page.

### Verified reviews

A customer may create one review for a product only if a delivered order owned
by that customer contains the product. Store a `verifiedPurchase` flag and the
qualifying order ID internally. Never allow the client to submit that flag.

Review photos and pre-publication moderation are pending decisions and must not
be guessed.

## Phased execution plan

### Phase 0: secure the existing API

- [ ] Complete `SEC-01` through `SEC-06`.
- [ ] Add an authorization matrix test for every user, manager, and admin route.
- [ ] Add order-ownership tests.
- [ ] Confirm deleted users cannot authenticate.
- [ ] Confirm password reset does not reveal account existence.
- [ ] Update OpenAPI security declarations.

Exit criterion: all known launch-blocking authorization defects are fixed and
the existing typecheck, lint, tests, and build pass.

### Phase 1: make cash checkout production-ready

- [ ] Implement `shipping` with governorate seed data and admin configuration.
- [ ] Implement the shipping quote endpoint.
- [ ] Add order status and status history.
- [ ] Make cash-order creation idempotent.
- [ ] Add atomic inventory reservation or thoroughly tested compensation.
- [ ] Add server-side totals and shipping snapshots.
- [ ] Add customer cancellation after its cutoff policy is approved.
- [ ] Add admin/manager transition endpoints.
- [ ] Add order-created and status-changed notification events.
- [ ] Keep Stripe routes disabled or inaccessible in the release-one runtime.

Exit criterion: a logged-in customer can place one correct COD order, see only
their own order, and never create a duplicate or oversell inventory during a
retry or concurrent request.

### Phase 2: support the large launch catalog

- [ ] Migrate to the nested category tree.
- [ ] Add category-driven product specifications.
- [ ] Extend brand content for public brand pages.
- [ ] Implement Arabic-aware predictive search.
- [ ] Add the required search and listing indexes.
- [ ] Add merchandising data for homepage sections.
- [ ] Add migration scripts and representative beauty/cleaning seed data.

Exit criterion: customers can navigate three category levels, filter useful
beauty and cleaning attributes, browse a brand page, and obtain fast, relevant
search suggestions.

### Phase 3: trust and retention

- [ ] Restrict new reviews to delivered purchasers.
- [ ] Decide and implement review moderation/media only if approved.
- [ ] Decide out-of-stock visibility and back-in-stock subscription behavior.
- [ ] Decide whether loyalty ships; either complete it or feature-flag it off.
- [ ] Add approved order notification providers.
- [ ] Add customer communication preferences if more than one channel exists.

Exit criterion: no incomplete loyalty or notification behavior is visible to
customers, and published reviews have a trustworthy purchase relationship.

### Phase 4: operational hardening

- [ ] Add structured request logging with request IDs and no secrets or PII.
- [ ] Add readiness and liveness checks for the database and critical providers.
- [ ] Add query-performance tests for catalog and search.
- [ ] Add backup/restore and data-migration runbooks.
- [ ] Reconcile OpenAPI with the mounted routes automatically in CI if practical.
- [ ] Add load tests for search, product listing, cart, and COD order creation.

## Unresolved backend product decisions

Do not silently choose answers to these questions. Record each approved answer
in this file before implementing the dependent task.

1. Must an Egyptian phone number be OTP-verified before the first COD order?
   Recommended default: verify at the first checkout, not at signup.
2. Does Google sign-in remain available beside email/password?
3. What exact order transition and cancellation cutoff does operations use?
4. What are the fee, free-delivery threshold, and delivery estimate for each
   governorate?
5. Which channels send order confirmation and status updates?
6. What is the exchange/return window, and which opened beauty or cleaning
   products are excluded?
7. Are out-of-stock products visible, and is back-in-stock notification part of
   release one?
8. Are review photos required in release one, and are reviews moderated before
   publication?
9. Does loyalty launch in release one? If yes, when do pending points activate,
   how are they redeemed, and what happens on cancellation or return?
10. Is there a minimum order value or a maximum per-product quantity?
11. Do displayed prices include all applicable taxes?
12. Which support channels and operating hours appear to customers?

## Rules for implementation agents

### Before changing code

1. Read this file completely.
2. Read the route, controller, model, validator, tests, and OpenAPI section for
   the module in scope.
3. Check `git status` and preserve unrelated user changes.
4. Identify the task ID from the gap register.
5. State the exact files and API contracts expected to change.
6. If the task depends on an unresolved decision, stop and ask for that decision.

### While changing code

1. Implement one task or one tightly connected slice at a time.
2. Do not combine a feature, a directory migration, and unrelated cleanup in
   one change.
3. Use `async`/`await` and accurate types; do not introduce `any`.
4. Use `import type` for type-only imports and retain `.js` on local NodeNext
   imports.
5. Keep controllers thin and move business rules into services.
6. Do not access another module's private model directly when a public service
   contract exists.
7. Do not use `@ts-ignore`; use a justified `@ts-expect-error` only when no
   typed alternative exists.
8. Do not swallow errors or add empty catch blocks.
9. Do not log tokens, passwords, reset codes, addresses, phone numbers, email
   addresses, or raw request bodies.
10. Do not trust client totals, ownership IDs, roles, or verified flags.
11. Add Zod validation before controller execution.
12. Add authorization and ownership before reading or mutating data.
13. Update tests and `openapi.yaml` in the same task.
14. Write a reversible migration for every persisted schema change.
15. Preserve existing response envelopes unless the task explicitly versions
    the contract.

### Prohibited shortcuts

- Do not mark a task complete because a model field exists without a route,
  service, tests, and consumer-ready contract.
- Do not duplicate category models to obtain another nesting level.
- Do not calculate shipping or final totals in the browser.
- Do not expose a generic status update that accepts any string.
- Do not decrement or restore stock in more than one uncontrolled code path.
- Do not award loyalty points without activation, reversal, and idempotency.
- Do not create public bulk-delete endpoints.
- Do not copy authentication middleware manually into controllers.
- Do not add a new dependency before checking whether the repository already
  provides the capability.
- Do not edit generated uploads or commit test upload artifacts.

## Definition of done for every backend task

A task is complete only when all applicable items are true:

- [ ] The approved requirement and task ID are documented.
- [ ] Request and response DTOs are explicit.
- [ ] Zod validates all untrusted input.
- [ ] Authorization and ownership rules are enforced.
- [ ] Business logic is in a service, not an Express controller.
- [ ] Persistence changes include indexes and a reversible migration when needed.
- [ ] Success, validation, authentication, authorization, not-found, and conflict
      paths are tested.
- [ ] Concurrency and idempotency are tested when stock, orders, totals, or points
      are involved.
- [ ] Customer-visible errors use localization keys.
- [ ] `openapi.yaml` matches the implemented contract.
- [ ] No sensitive values are logged or returned.
- [ ] The checklist in this README is updated only after verification succeeds.
- [ ] Typecheck, lint, tests, and build pass.

Run from the repository root:

```sh
pnpm --filter @repo/api typecheck
pnpm --filter @repo/api lint
pnpm --filter @repo/api test
pnpm --filter @repo/api build
```

## Detailed TypeScript implementation reference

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
│   │   ├── products/
│   │   │   ├── products.controller.ts
│   │   │   ├── products.model.ts
│   │   │   ├── products.repository.ts
│   │   │   ├── products.route.ts
│   │   │   ├── products.service.ts
│   │   │   ├── products.types.ts
│   │   │   ├── products.validator.ts
│   │   │   └── index.ts
│   │   └── orders/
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

export interface AddProductToCartBody {
  productId: string;
  quantity: number;
}

export interface CartProductParams {
  productId: string;
}

export interface CartItem {
  price: number;
  product: Types.ObjectId;
  quantity: number;
}

export interface CartEntity {
  items: CartItem[];
  user: Types.ObjectId;
}

export type CartDocument = HydratedDocument<CartEntity>;

export type PopulatedCartItem = Omit<CartItem, "product"> & {
  product: { stock: number };
};
```

The controller imports only the contracts it needs:

```ts
// modules/cart/cart.controller.ts
import type { RequestHandler } from "express";

import type { AddProductToCartBody, CartProductParams } from "./cart.types.js";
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

controllers/productController.ts    -> src/modules/products/products.controller.ts
models/productModel.ts              -> src/modules/products/products.model.ts
routes/productRoute.ts              -> src/modules/products/products.route.ts
packages/zod/src/product/         -> shared Product request schemas and types
product interfaces and aliases      -> src/modules/products/products.types.ts
```

The target is clear module ownership and explicit boundaries, not the largest
possible number of files.
