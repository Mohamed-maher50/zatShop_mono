# Dashboard CRUD Rollout and Verification

## Scope

Use this checklist when applying the dashboard CRUD pattern across modules. The
backend and OpenAPI contract determine which operations belong in the dashboard;
do not create a UI for an operation the logged-in dashboard role cannot perform.

## Module contract matrix

| Feature       | Dashboard mutations           | Backend path and method                                                             | Form or control                                                                                                                              |
| ------------- | ----------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Categories    | create, update, delete        | `POST /categories`, `PUT /categories/{id}`, `DELETE /categories/{id}`               | Multipart create/edit forms and delete confirmation. Delete is admin-only.                                                                   |
| Brands        | create, update, delete        | `POST /brands`, `PUT /brands/{id}`, `DELETE /brands/{id}`                           | Multipart create/edit forms and delete confirmation. Delete is admin-only.                                                                   |
| Subcategories | create, update, delete        | `POST /subcategories`, `PUT /subcategories/{id}`, `DELETE /subcategories/{id}`      | Create/edit forms with a category select and delete confirmation. Delete is admin-only.                                                      |
| Products      | create, update, delete        | `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}`                     | Product create/edit form using the image-upload contract and delete confirmation. Delete is admin-only.                                      |
| Coupons       | create, update, delete        | `POST /coupons`, `PUT /coupons/{id}`, `DELETE /coupons/{id}`                        | Create/edit forms and delete confirmation.                                                                                                   |
| Governments   | create, update, delete        | `POST /governments`, `PUT /governments/{id}`, `DELETE /governments/{id}`            | Create/edit forms and delete confirmation.                                                                                                   |
| Cities        | create, update, delete        | `POST /cities`, `PUT /cities/{id}`, `DELETE /cities/{id}`                           | Create/edit forms with a government select and delete confirmation.                                                                          |
| Users         | create, update, delete        | `POST /users`, `PUT /users/{id}`, `DELETE /users/{id}`                              | Admin-only create/edit forms and delete confirmation. Password change is a separate flow.                                                    |
| Contacts      | update, change status, delete | `PUT /contacts/{id}`, `PATCH /contacts/{id}/toggle-status`, `DELETE /contacts/{id}` | Edit form, status control, and delete confirmation. Public contact creation is not a dashboard form.                                         |
| Orders        | mark paid, mark delivered     | `PATCH /orders/{id}/pay`, `PATCH /orders/{id}/deliver`                              | Confirmation controls. Order creation belongs to checkout, not dashboard CRUD.                                                               |
| Reviews       | delete where authorized       | `DELETE /reviews/{id}`                                                              | Delete confirmation. Dashboard admins/managers must not receive create/edit UI when the backend restricts those operations to review owners. |

Confirm this table against both `apps/api/openapi.yaml` and the actual Express
route before implementation. If they disagree, diagnose and fix the contract
instead of coding around the mismatch in the web app.

## Per-feature implementation checklist

1. Read the feature's nearest `AGENTS.md`, backend route, shared Zod schema,
   OpenAPI path, generated client type, table hook, view, locale messages, and
   public indexes.
2. Confirm allowed roles, method, path parameters, request content type,
   required fields, response status, and response body.
3. Add or reuse one feature schema and infer its input type.
4. Add a server service that maps the feature input to the exact OpenAPI request.
5. Add create, update, delete, or status Server Actions only for supported
   operations.
6. Add stable list and detail cache tags.
7. Add feature-local TanStack mutation hooks that await invalidation after an
   action succeeds.
8. Add create/edit forms and destructive confirmations where applicable.
9. Add row actions and page actions to the dashboard view.
10. Update the feature root index, server index, component catalog, and every
    locale file.
11. Remove the superseded client-side mutation path.
12. Verify through the feature's public interface.

## Related invalidation

Use the smallest set that keeps real readers correct:

| Mutation                  | Required invalidation                                                              |
| ------------------------- | ---------------------------------------------------------------------------------- |
| Create resource           | Resource list queries and list tag.                                                |
| Update resource           | Resource list queries, affected detail query, list tag, and detail tag.            |
| Delete resource           | Resource list queries, affected detail query, list tag, and detail tag.            |
| Update category or brand  | Also invalidate product readers only if they embed changed category or brand data. |
| Update government         | Also invalidate city readers only if they embed government data.                   |
| Mark order paid/delivered | Orders list plus affected order detail.                                            |
| Change contact status     | Contacts list plus affected contact detail.                                        |

Do not invalidate the entire QueryClient or use `router.refresh()` as a blanket
replacement for targeted invalidation.

## Verification order

Run focused checks after each feature, then the application checks after the
rollout.

### Contract checks

- Generated OpenAPI types accept the request body and method.
- Multipart fields match the backend upload middleware.
- The service treats every documented success status correctly, including
  responses without a JSON body.
- Unauthorized and forbidden responses return failure and do not invalidate
  caches.

### Validation checks

- Invalid input fails in the browser before a request.
- The same invalid input fails again when the action is called directly.
- Server field errors map to the correct form fields.
- Optional numbers, dates, empty strings, files, and relation IDs preserve their
  intended meaning.

### Cache checks

- Create refreshes every active list variant.
- Update refreshes the row and any open detail reader.
- Delete removes the row without a manual page refresh.
- A failed backend request leaves Next.js tags and TanStack queries untouched.
- A tagged server reader observes the write immediately after `updateTag`.

### UI checks

- Forms reset after success and when switching records.
- Dialogs remain open on failure.
- Pending state prevents duplicate writes.
- Destructive actions require confirmation.
- Role-restricted operations are absent or disabled.
- Arabic and English copy render correctly.

### Repository checks

Run the web type check/build command available in the repository, web lint, API
schema check, and relevant tests. Do not modify generated API schema files by
hand. Review the diff for unrelated files and build output before committing.

## Delivery boundaries

The rollout is one linked dashboard capability only when all affected modules
must ship together. Otherwise keep each feature on its own scoped branch and
integrate shared dashboard primitives first. Every branch must include its
necessary consumers, exports, translations, component-catalog entries, and
focused verification.
