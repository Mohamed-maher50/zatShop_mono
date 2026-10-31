# Dashboard CRUD Forms

## Scope

Use this reference for create, edit, delete-confirmation, and status-change UI
inside the dashboard.

## Required form design

Every editable dashboard resource uses:

- React Hook Form for field state;
- `zodResolver` for client validation;
- the same canonical schema used by the Server Action, or one explicit service
  translation when browser and backend shapes differ;
- a feature-local hook named `useDashboard<Entity>Form`;
- `Form`, `FormField`, `FormControl`, `FormLabel`, and `FormMessage` from the
  shared UI module;
- `form.handleSubmit(onSubmit)` on a real HTML `<form>`;
- translated labels, descriptions, success messages, and error messages in
  every supported locale.

The view or dialog renders fields. The hook owns defaults, reset behavior,
submission, mutation state, field-error mapping, navigation, and success
callbacks.

## Create and edit forms

Create and edit may share one presentation component when their fields are the
same. The hook must still receive an explicit mode and construct the correct
action input.

```ts
type ProductFormMode = { kind: "create" } | { kind: "edit"; productId: string };
```

Do not infer edit mode from whether an arbitrary field happens to exist.

Use backend records only to create explicit form defaults. Do not pass a raw
OpenAPI record through to an action.

## Resets

- Reset to create defaults after a successful create.
- Reset to the selected record whenever an edit dialog switches records.
- Reset when a dialog closes so stale values and errors do not appear next
  time.
- Use `form.reset(values)`; do not mutate individual fields in an effect when a
  single reset expresses the transition.

## Server validation errors

Client validation improves feedback but never replaces Server Action
validation. When the action returns `fieldErrors`, map them back into RHF:

```ts
for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
  const message = messages?.[0];
  if (message) form.setError(field, { type: "server", message });
}
```

Use a root form error for authentication, authorization, or general backend
failure. Do not show a validation failure as a success toast.

## Numeric and date inputs

- Convert number inputs intentionally with `valueAsNumber` or a schema coercion.
- Handle an empty optional number before coercion so it does not become `0` or
  `NaN` accidentally.
- Convert `datetime-local` values to ISO strings at the service seam.
- Keep currency values as numbers; formatting belongs in the view.

## Selects and relationships

Category, brand, government, and other relation fields should use typed query
data. Store the related entity ID as the form value and render the human name as
the option label.

Do not ask a dashboard user to paste a MongoDB ID when a list endpoint exists.
Load dependent options lazily when their parent selection changes, and preserve
the OpenAPI query key so cache invalidation works consistently.

## File uploads

- Validate accepted MIME types and required files on the client.
- Validate again in the Server Action.
- Use `FormData` only at the service seam.
- Do not serialize a `File` into JSON.
- Do not set multipart `Content-Type` manually.
- For edit forms, make a replacement image optional and preserve the existing
  image when no new file is selected.

## Product images

Use the backend image-upload flow declared in OpenAPI. Upload images first when
the contract exposes a dedicated upload endpoint, then submit the returned image
objects in the product create or update action. Do not ask users to type image
JSON or comma-separated URLs when a supported upload UI can be built.

## Delete confirmation

Delete uses an alert dialog, not an editable form. It must:

- show the record name or identifier;
- state that the operation is destructive;
- disable repeated submission while pending;
- call a feature-local delete mutation with only the record ID;
- close only after `{ ok: true }`;
- keep the dialog open and show an error when deletion fails.

## Row actions

Add an actions column only for operations the backend authorizes for the current
dashboard role. Keep row-action UI small and delegate behavior to feature hooks.

- Create belongs in the table page action slot.
- Edit and delete belong on the relevant row.
- Status transitions may be buttons or confirmation dialogs when there is no
  editable payload.
- Hide or disable impossible transitions, such as marking an already delivered
  order delivered again.

## Localization

Add keys to every locale in the same change. Prefer these semantic groups:

```text
<feature>.form.create.*
<feature>.form.edit.*
<feature>.delete.*
<feature>.actions.*
dashboard.crud.*       # only truly shared copy
```

Field validation messages shared with the API belong in `packages/i18n` or the
canonical shared schema. UI-only copy stays in the web locale files.

## Accessibility

- Every control has a visible label.
- Invalid controls receive `aria-invalid` through `FormControl`.
- Dialogs have a title and description.
- Submit works with the keyboard through the HTML form.
- Icon-only row actions have translated accessible labels.
- Pending state disables duplicate submissions without removing focus.

## Reuse rule

A shared form field or dialog frame is appropriate only when at least two
features have the same stable interface. Validation, defaults, backend mapping,
and success behavior remain feature-local. Avoid a configuration-driven global
CRUD form that hides accepted fields or backend translations behind broad
records.
