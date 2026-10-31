# Dashboard CRUD Server Actions and Cache Coherence

## Scope

Use this reference whenever a dashboard feature creates, updates, deletes, or
performs another backend mutation. It covers the seam between a dashboard form,
a Next.js Server Action, the generated OpenAPI client, the backend, the Next.js
data cache, and the TanStack Query cache.

Read this together with:

- [validation and actions](validation-and-actions.md)
- [feature boundaries](feature-boundaries.md)
- [module indexes](module-indexes.md)
- [dashboard CRUD forms](dashboard-crud-forms.md)
- [dashboard CRUD rollout](dashboard-crud-rollout.md)

## Required flow

Every dashboard mutation follows this sequence:

```text
React Hook Form
  -> client Zod validation
  -> feature-local submit hook
  -> feature-local Server Action
  -> server Zod validation
  -> authenticated backend request
  -> confirm a successful HTTP response
  -> update Next.js cache tags
  -> return a serializable action result
  -> invalidate matching TanStack Query keys
  -> close/reset the form and show feedback
```

Do not update either cache before the backend confirms success. Do not treat a
resolved request as success without checking the response status.

## Feature layout

Use the following structure for a CRUD-capable feature:

```text
src/features/<feature>/
├─ components/
│  ├─ dashboard-<entity>-create-dialog.tsx
│  ├─ dashboard-<entity>-edit-dialog.tsx
│  └─ dashboard-<entity>-delete-dialog.tsx
├─ hooks/
│  ├─ use-dashboard-<entity>-form.ts
│  └─ use-dashboard-<entity>-mutations.ts
├─ schemas/
│  └─ dashboard-<entity>.schema.ts
├─ types/
│  └─ dashboard-<entity>-action.types.ts
├─ server/
│  ├─ dashboard-<entity>.actions.ts
│  ├─ dashboard-<entity>.service.ts
│  ├─ dashboard-<entity>.cache.ts
│  └─ index.ts
└─ index.ts
```

Use fewer files only when the resulting module still has one clear owner for
validation, backend translation, cache tags, and UI state. Do not create thin
pass-through files merely to match the tree.

## Ownership

### Schema

The feature schema is the canonical input contract for the form and Server
Action. Infer input types with `z.infer`; do not duplicate the shape in a
hand-written interface.

Prefer a compatible schema from `@repo/zod` when it models the browser input
and backend input exactly. Create a feature form schema when the browser shape
differs, such as file uploads, comma-separated inputs, or optional empty form
values. Translate that form shape exactly once at the service seam.

### Server Action

The Server Action coordinates work. It must:

1. authenticate the caller and obtain the backend access token;
2. treat the incoming value as `unknown`;
3. validate it with the feature schema;
4. call the feature service;
5. update cache tags only after a successful backend response;
6. return a small serializable result.

The action must not contain form state, toast copy, query invalidation, or
backend response mapping that belongs in the service.

### Service

The service owns the external backend contract. It must:

- use the generated OpenAPI client for JSON endpoints;
- use multipart `FormData` only for endpoints declared as multipart;
- send the exact HTTP method and path declared by the backend contract;
- add the bearer token on the server;
- explicitly construct request bodies instead of forwarding broad object
  spreads;
- check the actual HTTP response status;
- map backend data into the smaller contract required by the caller.

Do not hand-edit `api-schema.ts`. Change `apps/api/openapi.yaml` and regenerate
the client when the generated contract is wrong.

### Cache module

The cache module owns stable tag names and the relationship between list and
detail tags.

```ts
export const productCacheTags = {
  list: "dashboard:products",
  detail: (id: string) => `dashboard:product:${id}`,
};
```

Create invalidates the list tag. Update and delete invalidate the list and the
affected detail tag. Add related tags only when a real cached reader depends on
the changed data.

## Action result

Use a discriminated, serializable result. Do not return `Response`, SDK errors,
access tokens, raw database records, or exception objects to the client.

```ts
export type DashboardActionResult =
  | { ok: true }
  | {
      ok: false;
      code:
        | "AUTHENTICATION_REQUIRED"
        | "FORBIDDEN"
        | "VALIDATION_ERROR"
        | "REQUEST_FAILED";
      fieldErrors?: Record<string, string[]>;
    };
```

Map expected validation and backend failures into this result. Unexpected
failures may be logged server-side without leaking secrets or raw backend
payloads.

## Authentication and authorization

A Server Action is a public mutation entry point. Rendering it only inside an
authenticated dashboard does not secure it.

- Prefer a server-side auth adapter that reads the current session and returns
  the backend access token.
- Never trust a role supplied by the browser. The backend remains the final
  authorization authority.
- If the current auth integration can only supply a token from the client,
  treat that as a temporary compatibility path: validate that it is a non-empty
  string, forward it only to the backend, never return, persist, or log it, and
  keep the backend authorization check mandatory.
- Do not invent a `requireAdmin` or `requireManager` helper without first
  inspecting the existing auth owner and backend role rules.

Delete and privileged status actions must receive only the target ID and the
requested change. Do not accept a complete trusted record from the browser.

## Next.js cache tags

Use `updateTag` inside a Server Action when the user must immediately read their
write. Call it only after the backend succeeds.

```ts
await updateProduct(validatedInput, accessToken);
updateTag(productCacheTags.list);
updateTag(productCacheTags.detail(validatedInput.id));
return { ok: true };
```

Use `revalidateTag(tag, "max")` only when stale-while-revalidate behavior is
deliberate. Do not call either function from a Client Component.

A tag changes data only when a server-side reader uses the same tag through a
tagged fetch or cache. Dashboard tables currently read through TanStack Query in
the browser, so TanStack invalidation remains required even when the action also
updates Next.js tags.

## TanStack Query cache

Client invalidation belongs in the feature mutation hook. After an action
returns `{ ok: true }`:

- invalidate every list query for the endpoint, including all pages, filters,
  and sorts;
- invalidate the affected detail query for update and delete;
- await invalidation before completing success UI that promises fresh data.

Use query keys produced by `openapi-react-query` or a verified endpoint prefix.
Do not duplicate business-specific query keys in `tanstask.lib.ts`.

```ts
const result = await updateMutation.mutateAsync(input);

if (result.ok) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["get", "/products"] }),
    queryClient.invalidateQueries({
      queryKey: ["get", "/products/{id}"],
      predicate: matchesProductId(input.id),
    }),
  ]);
}
```

Keep `tanstask.lib.ts` focused on creating the typed OpenAPI React Query client.
A generic, verified query-key helper may live there; feature-specific cache
policy stays in the owning feature.

## Multipart endpoints

Categories and brands use multipart uploads. The client form schema validates a
`File`, and the service creates `FormData` explicitly.

```ts
const data = new FormData();
data.set("name", input.name);
data.set("image", input.image);
```

Do not set the `Content-Type` header manually for multipart requests; the fetch
implementation must add the boundary.

## Exports

- Export client-safe components, hooks, schemas, and types from the feature
  root `index.ts`.
- Export actions and server services from `server/index.ts`, starting that file
  with `import "server-only"`.
- A Client Component may import a specific `"use server"` action module when it
  needs an action reference. Do not import a `server-only` barrel into the
  client graph.
- Use named exports. Never use `export *`.

## Prohibited patterns

- Client-side `fetch` for dashboard mutations when a Server Action owns the
  mutation.
- Client-only validation.
- A Server Action that accepts already-trusted typed input without parsing.
- Invalidating cache tags or queries when the backend failed.
- Calling `router.refresh()` as the only TanStack Query refresh mechanism.
- Returning raw backend errors, tokens, or records from actions.
- Creating one global form hook that contains unrelated feature rules.
- Manually changing generated OpenAPI types.
