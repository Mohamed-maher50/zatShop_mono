# OpenAPI Components and Generated Types

## Scope

Read this reference before extracting OpenAPI components, documenting an API
object, or creating or changing API request/response types in a feature. It
also applies when a user asks for "schema only" or "components only".

## Contract sources

| Source                                                                               | Role                                                                                                                   |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `apps/api/openapi.yaml`                                                              | Maintained OpenAPI contract; input to the web type generator.                                                          |
| `apps/api/routes/`, `apps/api/controllers/`, `apps/api/models/`, `packages/zod/src/` | Evidence of implemented routes, serialization, persistence, and validation when documenting or reconciling a contract. |
| `apidog/openapi.json`                                                                | Separate Apidog export; use when explicitly requested, without assuming it matches the maintained contract.            |
| `apps/web/src/lib/api-schema.ts`                                                     | Generated TypeScript output; read it, but never edit it by hand.                                                       |
| `apps/web/src/lib/index.ts`                                                          | Public web exports for generated `components`, `paths`, and `operations` types.                                        |

Use the source supplied or named by the user for an extraction. Otherwise use
`apps/api/openapi.yaml`. Identify the document's OpenAPI version before working;
do not merge different documents or silently translate between versions.

An extraction preserves the selected source, even if another source differs.
For a new or changed integration, trace the relevant backend route, validator,
controller, shared handlers, serialization, and populated relations. A database
model alone does not describe the public request or response. Report a contract
mismatch with evidence and follow the debugging workflow before fixing it.

## Extract existing components

1. Determine the requested entity and scope: for example, `Product`, its create
   input, or all schemas. If unspecified, extract the named entity schemas and
   the dependencies needed to make their references resolve.
2. Parse the complete selected JSON or YAML document with an available parser.
   Select exact names from `components.schemas`; do not use text slicing or
   infer an object from a few example fields.
3. Copy each selected schema without changing its meaning. Preserve property
   names, `required`, enums, constraints, formats, defaults, examples,
   descriptions, `readOnly`, `writeOnly`, `additionalProperties`, nullability,
   discriminator mappings, and composition such as `allOf`, `oneOf`, or `anyOf`.
4. Follow references recursively, including references inside array `items`,
   composed schemas, and `additionalProperties`. Include every referenced local
   component once. Track visited references so cycles terminate while keeping
   recursive `$ref` links intact. Follow local discriminator mapping targets
   too. Resolve JSON Pointer escapes (`~1` and `~0`) when looking up references.
5. Keep component names and local references stable, such as
   `#/components/schemas/ProductImage`. Include other component sections only
   when requested or required by a dependency. Do not export unrelated schemas,
   security schemes, parameters, or responses by default.
6. For a reference outside `components`, an external file/URL, or a missing
   target, inspect and resolve it before claiming the output is self-contained.
   Never invent a placeholder schema or silently drop the reference. If it
   cannot be resolved, report the exact unresolved target as a blocker.
7. Check that every local reference in the result resolves, including recursive
   references. Compare the selected schemas and dependency closure with the
   source; extraction must not loosen or tighten the contract.

Keep the source's schema dialect during extraction. In particular, do not
silently rewrite `nullable` into a null union, or the reverse. If the source
mixes dialects, preserve it for a literal extraction and report that issue
separately when validation or correction is requested.

## Define a missing component

Only create or restructure schemas when the task calls for it. Extracting an
existing component does not authorize redesigning the contract.

- Check existing components and their callers before adding a name. Reuse the
  authoritative definition of the same concept.
- Derive fields and constraints from the implemented public contract. Preserve
  absent versus optional versus nullable fields, ID versus populated-object
  relations, and the actual JSON or multipart representation.
- Keep response objects separate from create/update inputs when their contracts
  differ. Do not assume every response field is writable or make every update
  field optional without checking the update validator.
- Use existing naming conventions; use descriptive PascalCase names for new
  components. Keep small one-off nested structures inline unless a separate
  component represents a reused or meaningful contract.
- Update affected `$ref` callers when extracting an inline definition. Remove
  the superseded definition; do not maintain two copies of the same contract.
- Edit `apps/api/openapi.yaml` for repository contract changes. Do not replace
  the complete document with a components-only fragment or overwrite the
  Apidog export as a side effect.

## Output for schema-only requests

Return one YAML or JSON block containing `components` and only the requested
sections plus required dependencies. Default to `components.schemas` for
object requests. Match an explicitly requested format; otherwise use YAML.

Do not include `openapi`, `info`, `servers`, `paths`, endpoint implementations,
TypeScript declarations, or explanatory prose when the user requests only
components. Do not add request/response envelopes unless requested or referenced
by the selected schemas. If the user requests the inner schema map rather than
the `components` wrapper, honor that shape. Check its references after placing
it under `components.schemas` in the destination document.

A components fragment is for insertion into a full OpenAPI document. Validate
it in a temporary document using the source's OpenAPI version and the minimum
required document fields; do not add that wrapper to schema-only output.

## Use components in application code

### Required locations

| Purpose                                             | Location                                                     |
| --------------------------------------------------- | ------------------------------------------------------------ |
| Source OpenAPI contract                             | `apps/api/openapi.yaml`                                      |
| Generated OpenAPI TypeScript types                  | `apps/web/src/lib/api-schema.ts`                             |
| Public generated type exports                       | `apps/web/src/lib/index.ts`                                  |
| Product API type aliases                            | `apps/web/src/features/products/types/product.types.ts`      |
| Category API type aliases                           | `apps/web/src/features/categories/types/category.types.ts`   |
| Any other feature's API type aliases                | `apps/web/src/features/<feature>/types/<entity>.types.ts`    |
| Feature form validation and its inferred input type | `apps/web/src/features/<feature>/schemas/<entity>.schema.ts` |

`api-schema.ts` is generated and must never be edited manually. A feature type
file contains only aliases or view-facing contracts used by that feature; it is
not another copy of the OpenAPI object. Export the type through that feature's
`index.ts` when another feature needs it.

Import generated types through the existing public entry point:

```ts
import type { components, paths } from "@/lib";

type Product = components["schemas"]["Product"];
type CreateProductBody =
  paths["/products"]["post"]["requestBody"]["content"]["application/json"];
```

For example, put the reusable product alias in
`apps/web/src/features/products/types/product.types.ts`:

```ts
import type { components } from "@/lib";

export type Product = components["schemas"]["Product"];
```

- Use `components["schemas"]["ExistingName"]` for named API objects and named
  inputs. Verify each name exists before using it.
- For inline inputs, responses, or query parameters, index the actual generated
  `paths` or `operations` type with the endpoint, method, status, and media type.
  Do not add a schema solely to avoid an indexed type.
- Do not hand-write a duplicate interface, use `any`, or cast away a mismatch
  to make API data fit a UI model. Keep genuine view/domain types in their
  owning feature and explicitly map API data there.
- Generated TypeScript types do not perform runtime validation. Follow
  [validation and actions](../.agents/references/validation-and-actions.md) for
  untrusted input and browser forms; use the owning Zod schema and its inferred
  input type. Do not replace runtime schemas with type aliases.
- Read the relevant CRUD references when changing actions, forms, or cache
  behavior. This reference does not change those workflows.

## Verification

For documentation-only changes, check Markdown formatting and local links;
an application build is unnecessary.

For an extraction, parse the output, verify dependency closure and schema
preservation, and validate it inside a temporary full document. Use installed
OpenAPI tooling where available; report checks that could not run.

After changing the maintained contract, run from the repository root:

```sh
pnpm --filter web generate:api
pnpm --filter web check:api
pnpm --filter web exec tsc --noEmit
```

Inspect the generated diff for unintended contract changes. Run relevant API
tests when implemented behavior changes, and add the regression case required
by the debugging workflow for a confirmed defect. Preserve unrelated edits,
including pre-existing changes to either OpenAPI document or generated types.
