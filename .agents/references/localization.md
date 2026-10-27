# Localization Messages

## Scope

Use this reference for message keys, locale files, `next-intl`, and copy shared
between the web app and API.

## Ownership

- Use `next-intl` for web UI messages in `apps/web/src/i18n/messages/`.
- Put framework-neutral messages shared by API and web code in `packages/i18n`.
- Keep API validator adapters in the consuming application, not the shared
  message package.

## File structure

The current root locale files are appropriate while small. When they become
hard to review, split by locale and business domain:

```text
apps/web/src/i18n/messages/
├─ en/
│  ├─ common.json
│  ├─ storefront.json
│  ├─ auth.json
│  ├─ products.json
│  ├─ cart.json
│  ├─ checkout.json
│  ├─ account.json
│  └─ dashboard/
│     ├─ overview.json
│     ├─ products.json
│     ├─ categories.json
│     ├─ orders.json
│     └─ users.json
└─ ar/
   └─ ...the same structure
```

Locale directory shapes must stay identical. Add/update all locales in the same
change unless an explicit translation workflow says otherwise.

## Key conventions

- Use semantic, consistently cased keys: `checkout.shippingAddress.title`.
- Do not use visual or positional names: `sectionOneTitle`.
- Keep key casing uniform; do not mix variants such as `subtitle` and
  `subTitle`.
- Group copy by domain, not by page implementation or individual component,
  unless the component is a stable independently owned domain unit.
