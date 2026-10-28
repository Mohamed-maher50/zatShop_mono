# React Hook Form

## Scope

Apply this reference whenever a client-side form is added or changed, including
account settings, authentication, checkout, contact, search, and filters.

## Required pattern

- Use React Hook Form with `zodResolver`; do not read `FormData` manually and
  do not use `next/form` for client input.
- Define one Zod schema in the owning feature and export its `z.infer` type.
- Put state transitions, initial values, submit behavior, resets, and external
  navigation in a feature-local hook named `use<Feature>Form`.
- Keep the view/component focused on presentation: render `Form`,
  `FormField`, `FormControl`, `FormLabel`, and `FormMessage`, then delegate
  submission to the hook's returned form object.
- Use `form.reset(values)` when an editor changes record or opens a new form.
- Use `form.handleSubmit(onSubmit)` on the HTML `<form>` element. The element
  remains necessary for accessibility and keyboard submission; it is not a
  manual-native-form implementation.
- For URL-backed search and filter forms, let the feature hook validate values
  and use the router to update the URL. Preserve unrelated query parameters in
  the hook.

## Canonical structure

```text
features/<feature>/
├─ schemas/<feature>.schema.ts  # Zod schema and inferred type
├─ hooks/use-<feature>-form.ts  # useForm, submit/reset/navigation behavior
└─ components/<feature>-form.tsx # shadcn form presentation
```

```tsx
const form = useForm<Input>({
  resolver: zodResolver(inputSchema),
  defaultValues,
});

return { form, onSubmit: form.handleSubmit(submit), reset: form.reset };
```

## UI rules

- Use `FormField`, `FormControl`, `FormLabel`, and `FormMessage` for controls
  managed by React Hook Form.
- Use `Field`, `FieldGroup`, and `FieldLabel` for layout. Use `FieldError` for
  aggregated or lower-level errors. Mark invalid `Field` containers with
  `data-invalid` and their controls with `aria-invalid`.
- Keep a form hook within its feature; do not create one global hook that
  collects unrelated business rules.
