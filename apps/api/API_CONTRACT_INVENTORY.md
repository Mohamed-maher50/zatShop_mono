# API contract inventory

Task 1 baseline for the TypeScript migration.

Status: source-audited on 2026-08-26. This document records the behavior implemented by the current JavaScript server. It is a migration baseline, not a redesign or a proposed API specification.

## Scope and migration rule

The inventory is derived from the Express entry point, route modules, controllers, validators, shared handler factory, and Mongoose schemas in this application.

During the TypeScript conversion, preserve every method, path, middleware ordering, authorization check, status code, response envelope, and validation response described below. Changes marked as security-sensitive or inconsistent require a separate approved API-change task; they are not to be changed as part of the language migration.

The server has these mounted route groups:

| Base path             | Router         |
| --------------------- | -------------- |
| /api/v1/categories    | categories     |
| /api/v1/subcategories | subcategories  |
| /api/v1/brands        | brands         |
| /api/v1/products      | products       |
| /api/v1/users         | users          |
| /api/v1/auth          | authentication |
| /api/v1/reviews       | reviews        |
| /api/v1/wishlist      | wishlist       |
| /api/v1/addresses     | addresses      |
| /api/v1/coupons       | coupons        |
| /api/v1/cart          | cart           |
| /api/v1/orders        | orders         |

In addition, POST /webhook-checkout is mounted before JSON body parsing and receives the raw Stripe request body.

## Shared contract

### Authorization

| Label                  | Current implementation                                                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public                 | No authentication middleware.                                                                                                                             |
| Authenticated          | Authorization header must be Bearer followed by a JWT. The token must identify an existing user and must not predate that user's passwordChangedAt value. |
| User / Manager / Admin | Authenticated, then authController.allowedTo checks the listed roles.                                                                                     |

Zod validation failures return field-keyed errors without transport-source
prefixes such as `body` or `params`:

```json
{
  "status": "fail",
  "errors": {
    "email": "Invalid email format",
    "variants.0.price": "Price must be >= 0"
  }
}
```

with status 400.

Operational errors in production return:

```json
{ "status": "fail" | "error", "message": "..." }
```

Development errors additionally include error and stack properties. A duplicate MongoDB key is translated to status 400; invalid or expired JWTs are translated to status 401. The application catch-all turns unmatched routes into status 400 with an API error message.

### Shared CRUD response envelopes

The category, subcategory, brand, product, review, user, coupon, and order handlers use a shared factory. Its current response envelopes are:

| Operation            | Status | Body                                |
| -------------------- | ------ | ----------------------------------- |
| Get collection       | 200    | { results, paginationResult, data } |
| Get one              | 200    | { data }                            |
| Create               | 201    | { data }                            |
| Update               | 200    | { data }                            |
| Delete / soft delete | 204    | Empty response                      |

Collection queries support filter fields, keyword search, fields, sort, page, and limit. The default sort is -createdAt and the default page limit is 50. Product keyword search uses title and description; user keyword search uses name and email; other resources search name.

For products, the generic handler additionally populates category, subcategory, and brand through the schema, and product detail requests explicitly populate reviews and brand.

### Resource field reference

Response data is serialized Mongoose data with identifiers and timestamps, plus the fields below. This table is intended to make the TypeScript model boundaries explicit; it does not replace the exact schema behavior.

| Resource    | Primary fields and relations                                                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Category    | name, slug, image                                                                                                                                                                             |
| Subcategory | name, slug, category, isDeleted                                                                                                                                                               |
| Brand       | name, slug, image, isDeleted                                                                                                                                                                  |
| Product     | title, slug, description, imageCover, category, subcategory, brand, images, options, variants, ratingsAverage, ratingsQuantity, isFreeShipping, TotalSold, TotalStock                         |
| User        | name, slug, email, phone, image, role, wishlist, addresses. Password and reset fields are normally select:false.                                                                              |
| Review      | review, rating, user, product, isDeleted. User is populated with name and image.                                                                                                              |
| Cart        | user, items, subtotal, coupon, couponValue, totalPriceAfterDiscount. An item includes product, variantSku, title, image, variant, quantity, subtotal, price, and optional priceAfterDiscount. |
| Coupon      | name, expire, discount, active                                                                                                                                                                |
| Order       | publicId, user, cartItems, shippingAddress, taxPrice, shippingPrice, subtotal, totalOrderPrice, paymentMethodType, isPaid, paidAt, isDelivered, deliveredAt                                   |

## Catalog endpoints

### Categories

| Method and path                                   | Access and middleware                                                    | Request contract                                                                                                                                      | Success response                |
| ------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| GET /api/v1/categories                            | Public                                                                   | Optional shared collection query parameters.                                                                                                          | 200 shared collection envelope. |
| POST /api/v1/categories                           | Admin or manager                                                         | Validator requires name with at least 3 characters and an http(s) image URL ending jpg, jpeg, png, gif, or webp. The validator writes slug from name. | 201 { data: category }.         |
| DELETE /api/v1/categories                         | Public; no validator or authorization                                    | No body contract. Deletes every category.                                                                                                             | 204 empty response.             |
| GET /api/v1/categories/:id                        | Public                                                                   | id must be a MongoDB ObjectId.                                                                                                                        | 200 { data: category }.         |
| PUT /api/v1/categories/:id                        | Admin or manager; Multer single image field image runs before validation | id must be a MongoDB ObjectId. name is optional and updates slug when supplied.                                                                       | 200 { data: category }.         |
| DELETE /api/v1/categories/:id                     | Admin only                                                               | id must be a MongoDB ObjectId.                                                                                                                        | 204 empty response.             |
| GET /api/v1/categories/:categoryId/subcategories  | Public; nested router with mergeParams                                   | categoryId filters subcategories. Optional shared collection query parameters.                                                                        | 200 shared collection envelope. |
| POST /api/v1/categories/:categoryId/subcategories | Admin or manager                                                         | categoryId is injected into body when category is absent; validator requires name of at least 2 characters and a MongoDB category id.                 | 201 { data: subcategory }.      |

### Subcategories

| Method and path                  | Access and middleware | Request contract                                                                                                        | Success response                |
| -------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| GET /api/v1/subcategories        | Public                | Optional shared collection query parameters. Soft-deleted records are filtered.                                         | 200 shared collection envelope. |
| POST /api/v1/subcategories       | Admin or manager      | name must have at least 2 characters; category is required and must be a MongoDB ObjectId. slug is generated from name. | 201 { data: subcategory }.      |
| GET /api/v1/subcategories/:id    | Public                | id must be a MongoDB ObjectId.                                                                                          | 200 { data: subcategory }.      |
| PUT /api/v1/subcategories/:id    | Admin or manager      | id must be a MongoDB ObjectId; name is passed through a slug generator and is not marked optional by the validator.     | 200 { data: subcategory }.      |
| DELETE /api/v1/subcategories/:id | Admin only            | id must be a MongoDB ObjectId. This is a soft delete that sets isDeleted.                                               | 204 empty response.             |

### Brands

| Method and path           | Access and middleware                             | Request contract                                                                                                                                                            | Success response                |
| ------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| GET /api/v1/brands        | Public                                            | Optional shared collection query parameters. Soft-deleted records are filtered.                                                                                             | 200 shared collection envelope. |
| POST /api/v1/brands       | Admin or manager                                  | name requires at least 3 characters; image must be an HTTPS Cloudinary URL. slug is generated from name. The upload middlewares are currently commented out for this route. | 201 { data: brand }.            |
| DELETE /api/v1/brands     | Public; no validator or authorization             | No body contract. Deletes every brand.                                                                                                                                      | 204 empty response.             |
| GET /api/v1/brands/:id    | Public                                            | id must be a MongoDB ObjectId.                                                                                                                                              | 200 { data: brand }.            |
| PUT /api/v1/brands/:id    | Admin or manager; Multer single image field image | id must be a MongoDB ObjectId; name is optional and regenerates slug when supplied. The resize middleware places a generated filename in body.image.                        | 200 { data: brand }.            |
| DELETE /api/v1/brands/:id | Admin only                                        | id must be a MongoDB ObjectId. This is a soft delete that sets isDeleted.                                                                                                   | 204 empty response.             |

### Products

| Method and path                          | Access and middleware        | Request contract                                                                                                                                                                                                                                                                                                                                                                                           | Success response                                         |
| ---------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| GET /api/v1/products                     | Public                       | Optional shared collection query parameters. Soft-deleted products are filtered.                                                                                                                                                                                                                                                                                                                           | 200 shared collection envelope.                          |
| POST /api/v1/products                    | Admin or manager             | Requires title (at least 3 chars), description, imageCover object with URL, at least one product image, options, at least one variant, valid category, optional valid subcategory ids belonging to that category, optional brand, and valid rating fields when supplied. Variant attributes must match declared option values; stock is non-negative; price is non-negative. slug is generated from title. | 201 { data: product }.                                   |
| GET /api/v1/products/:id                 | Public                       | id must be a MongoDB ObjectId.                                                                                                                                                                                                                                                                                                                                                                             | 200 { data: product }, with reviews and brand populated. |
| PUT /api/v1/products/:id                 | Admin or manager             | id must be a MongoDB ObjectId. title is optional and regenerates slug when supplied.                                                                                                                                                                                                                                                                                                                       | 200 { data: product }.                                   |
| DELETE /api/v1/products/:id              | Admin only                   | id must be a MongoDB ObjectId. This is a soft delete that sets isDeleted.                                                                                                                                                                                                                                                                                                                                  | 204 empty response.                                      |
| GET /api/v1/products/:productId/reviews  | Public; nested review router | productId filters reviews. Optional shared collection query parameters.                                                                                                                                                                                                                                                                                                                                    | 200 shared collection envelope.                          |
| POST /api/v1/products/:productId/reviews | Authenticated user role only | product is injected from productId and user from the JWT when absent. review and rating from 1 to 5 are required. A duplicate user/product review is rejected.                                                                                                                                                                                                                                             | 201 { data: review }.                                    |

## Review endpoints

| Method and path            | Access and middleware                 | Request contract                                                                                                                                                                       | Success response                |
| -------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| GET /api/v1/reviews        | Public                                | Optional shared collection query parameters. Soft-deleted records are filtered.                                                                                                        | 200 shared collection envelope. |
| POST /api/v1/reviews       | Authenticated user role only          | review and rating from 1 to 5 are required. The caller must currently supply valid user and product MongoDB ids on this non-nested route. Duplicate user/product reviews are rejected. | 201 { data: review }.           |
| GET /api/v1/reviews/:id    | Public                                | id must be a MongoDB ObjectId.                                                                                                                                                         | 200 { data: review }.           |
| PUT /api/v1/reviews/:id    | Authenticated user role only          | id must be a MongoDB ObjectId. Validator requires that the review exists and belongs to the current user. No body fields are route-validated.                                          | 200 { data: review }.           |
| DELETE /api/v1/reviews/:id | Authenticated user, manager, or admin | id must be a MongoDB ObjectId. Users may only delete their own review; managers and admins bypass that ownership check.                                                                | 204 empty response.             |

## Authentication endpoints

| Method and path                   | Access and middleware | Request contract                                                                                                                                               | Success response                                                                                   |
| --------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| POST /api/v1/auth/google          | Public                | id_token is required. It is verified against GOOGLE_CLIENT_ID.                                                                                                 | 201 { data: user, token }. A new Google user is created with role user when no email match exists. |
| POST /api/v1/auth/signup          | Public                | name at least 3 chars; unique valid email; password at least 6 chars; passwordConfirm must match; optional Egyptian mobile phone. slug is generated from name. | 201 { data: user, token }.                                                                         |
| POST /api/v1/auth/login           | Public                | Valid email and non-empty password.                                                                                                                            | 200 { data: user, token }. Incorrect credentials return 401.                                       |
| POST /api/v1/auth/forgotPasswords | Public                | email. No route validator.                                                                                                                                     | 200 { status: "Success", message: "Reset code sent to your email" }. Unknown email returns 404.    |
| POST /api/v1/auth/verifyResetCode | Public                | resetCode. No route validator.                                                                                                                                 | 200 { status: "Success" }. Invalid or expired code returns 400.                                    |
| PUT /api/v1/auth/resetPassword    | Public                | email and newPassword. No route validator.                                                                                                                     | 200 { token }. Unknown email returns 404; unverified reset code returns 400.                       |

## User endpoints

| Method and path                       | Access and middleware                  | Request contract                                                                                                                                                                                   | Success response                           |
| ------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| PUT /api/v1/users/changeMyPassword    | Authenticated                          | currentPassword, password, and passwordConfirm are required. Current password must match the JWT user's password; confirmation must match.                                                         | 200 { data: user, token }.                 |
| PUT /api/v1/users/updateMe            | Authenticated                          | Optional name, email, phone, and image. Only these fields are persisted; name updates slug. email must be unique/valid, phone must be Egyptian, and image must be a nullable HTTPS Cloudinary URL. | 200 { status: "success", data: { user } }. |
| GET /api/v1/users/getMe               | Authenticated                          | No body. The handler copies the JWT user's id to params.id before reading the user.                                                                                                                | 200 { data: user }.                        |
| DELETE /api/v1/users/deleteMe         | Authenticated                          | No body.                                                                                                                                                                                           | 204 empty response.                        |
| PUT /api/v1/users/change-password/:id | Public in the current route definition | id must be a MongoDB ObjectId; currentPassword, password, and passwordConfirm are required. Current password must match the target user.                                                           | 200 { data: user }.                        |
| GET /api/v1/users                     | Admin only                             | Optional shared collection query parameters.                                                                                                                                                       | 200 shared collection envelope.            |
| POST /api/v1/users                    | Admin only                             | Same validation as signup, including password confirmation and optional Egyptian phone.                                                                                                            | 201 { data: user }.                        |
| GET /api/v1/users/:id                 | Admin only                             | id must be a MongoDB ObjectId.                                                                                                                                                                     | 200 { data: user }.                        |
| PUT /api/v1/users/:id                 | Admin only                             | id must be a MongoDB ObjectId. Optional name regenerates slug; optional password is hashed; isDeleted is an optional boolean.                                                                      | 200 { data: user }.                        |
| DELETE /api/v1/users/:id              | Admin only                             | id must be a MongoDB ObjectId.                                                                                                                                                                     | 204 empty response.                        |

## Wishlist and address endpoints

| Method and path                     | Access and middleware | Request contract                                                                                                                                                               | Success response                                                                                       |
| ----------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| POST /api/v1/wishlist               | Authenticated         | productId. No route validator. Adds the value to the JWT user's wishlist set.                                                                                                  | 200 { status: "success", message: "Product added successfully to your wishlist", data: wishlist }.     |
| GET /api/v1/wishlist                | Authenticated         | No body.                                                                                                                                                                       | 200 { status: "success", data: wishlist }, with products populated.                                    |
| DELETE /api/v1/wishlist/:productId  | Authenticated         | productId path parameter; no validator.                                                                                                                                        | 200 { status: "success", message: "Product removed successfully from your wishlist", data: wishlist }. |
| POST /api/v1/addresses              | Authenticated         | Address object; no route validator. The address schema requires phone, city, governorate, firstName, and lastName; address and apartment are optional.                         | 200 { status: "success", message: "Address added successfully", data: addresses }.                     |
| GET /api/v1/addresses               | Authenticated         | No body.                                                                                                                                                                       | 200 { results, status: "success", data: addresses }.                                                   |
| GET /api/v1/addresses/:addressId    | Authenticated         | addressId path parameter; no validator.                                                                                                                                        | 200 { status: "success", data: address }.                                                              |
| PUT /api/v1/addresses/:addressId    | Authenticated         | addressId path parameter; no validator. Any supplied apartment, address, phone, city, governorate, firstName, and lastName overwrite the corresponding embedded-address field. | 200 { status: "success", message: "Address updated successfully", data: address }.                     |
| DELETE /api/v1/addresses/:addressId | Authenticated         | addressId path parameter; no validator.                                                                                                                                        | 200 { status: "success", message: "Address removed successfully", data: addresses }.                   |

## Coupon and cart endpoints

| Method and path              | Access and middleware                 | Request contract                                                                                                                                       | Success response                                                                                           |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| GET /api/v1/coupons          | Admin or manager                      | Optional shared collection query parameters. No route validator.                                                                                       | 200 shared collection envelope.                                                                            |
| POST /api/v1/coupons         | Admin or manager                      | Mongoose schema requires name, expire, and discount. No route validator.                                                                               | 201 { data: coupon }.                                                                                      |
| GET /api/v1/coupons/:id      | Admin or manager                      | No route validator.                                                                                                                                    | 200 { data: coupon }.                                                                                      |
| PUT /api/v1/coupons/:id      | Admin or manager                      | No route validator.                                                                                                                                    | 200 { data: coupon }.                                                                                      |
| DELETE /api/v1/coupons/:id   | Admin or manager                      | No route validator.                                                                                                                                    | 204 empty response.                                                                                        |
| POST /api/v1/cart            | Authenticated user, manager, or admin | productId must be a MongoDB ObjectId; variantSku must match PROD-XXXXXXXXXX; quantity must be a positive integer. Quantity is capped to variant stock. | 200 { status: "success", message: "Product added successfully to your cart", numOfCartItems, data: cart }. |
| GET /api/v1/cart             | Authenticated user, manager, or admin | No body. Missing cart returns 404.                                                                                                                     | 200 { status: "success", numOfCartItems, data: cart }.                                                     |
| DELETE /api/v1/cart          | Authenticated user, manager, or admin | No body.                                                                                                                                               | 204 empty response.                                                                                        |
| PUT /api/v1/cart/:sku        | Authenticated user, manager, or admin | sku must match PROD-XXXXXXXXXX; quantity must be a positive integer and is capped to stock.                                                            | 200 { status: "success", numOfCartItems, data: cart }.                                                     |
| DELETE /api/v1/cart/:sku     | Authenticated user, manager, or admin | sku must match PROD-XXXXXXXXXX.                                                                                                                        | 200 { status: "success", numOfCartItems, data: cart }.                                                     |
| PUT /api/v1/cart/applyCoupon | Authenticated user, manager, or admin | couponName. No route validator. Coupon must be active and unexpired.                                                                                   | 200 { status: "success", numOfCartItems, coupon, data: cart }.                                             |

## Order and payment endpoints

Every endpoint in this group first requires a valid JWT because the orders router applies authentication globally.

| Method and path                              | Access and middleware                              | Request contract                                                                                                                                                | Success response                                                  |
| -------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| POST /api/v1/orders/checkout-session/:cartId | Authenticated                                      | cartId; shippingAddress is passed as Stripe session metadata. No route validator.                                                                               | 200 { status: "success", session }. Missing cart returns 404.     |
| POST /api/v1/orders/:cartId                  | Authenticated user or admin                        | cartId; shippingAddress is stored on the new order. No route validator.                                                                                         | 201 { status: "success", data: order }. Missing cart returns 404. |
| GET /api/v1/orders                           | Authenticated user, manager, or admin              | Optional shared collection query parameters. A user role is filtered to its own orders; manager and admin requests are not additionally filtered.               | 200 shared collection envelope.                                   |
| GET /api/v1/orders/:id                       | Authenticated user, manager, or admin              | No route validator.                                                                                                                                             | 200 { data: order }.                                              |
| PATCH /api/v1/orders/:id/pay                 | Authenticated; no role middleware                  | No body. Sets isPaid and paidAt.                                                                                                                                | 200 { status: "success", data: order }.                           |
| PATCH /api/v1/orders/:id/deliver             | Authenticated; no role middleware                  | No body. Sets isDelivered and deliveredAt.                                                                                                                      | 200 { status: "success", data: order }.                           |
| POST /webhook-checkout                       | Stripe webhook, raw body parser before JSON parser | Requires stripe-signature and a valid Stripe event constructed from the raw request body. For checkout.session.completed it starts asynchronous order creation. | 200 { received: true }. Invalid signature returns 400 plain text. |

## Root endpoint

| Method and path | Access | Success response                                                 |
| --------------- | ------ | ---------------------------------------------------------------- |
| GET /           | Public | 200 { message: "server is running in PORT: <configured port>" }. |

## Contract-sensitive existing behavior

The following entries are intentionally documented because changing them during a TypeScript-only migration would alter authorization or client-visible behavior:

1. DELETE /api/v1/categories and DELETE /api/v1/brands are unprotected bulk-delete routes.
2. PUT /api/v1/users/change-password/:id has no authentication or role middleware.
3. PATCH /api/v1/orders/:id/pay and PATCH /api/v1/orders/:id/deliver require authentication but have no role restriction.
4. POST /api/v1/wishlist and all address routes require authentication but do not restrict the caller to the user role.
5. Several endpoints intentionally rely on Mongoose validation only and have no Zod route middleware.
6. The checkout session route is POST even though its controller comment says GET.
7. The deleteMe handler updates isDeleted to false, then responds 204. This source behavior must remain unchanged until separately approved.

## Baseline verification

The isolated Supertest suite in `test/api.integration.test.js` now verifies the application boundary, authentication, protected and public CRUD behavior, pagination and filtering, multipart upload handling, reviews, carts and coupons, orders, wishlist and address access, and Stripe webhook signature rejection against an in-memory MongoDB instance.

The suite includes explicit regression checks for the contract-sensitive behavior exercised by the migrated slices. Remaining contract-sensitive cases must be added alongside the domain slice that owns them before that slice is converted.

Phase 1 verification commands:

- `pnpm --filter @repo/api typecheck`
- `pnpm --filter @repo/api lint`
- `pnpm --filter @repo/api test`
- `pnpm --filter @repo/api build`
