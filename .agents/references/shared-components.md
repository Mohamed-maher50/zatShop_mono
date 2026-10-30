# Shared component catalog

## Scope and update rule

This is the agent-facing catalog for components in `apps/web/src/components`
and `apps/web/src/features/**/{components,views}`. Before creating a component,
look here for a reusable option. Keep feature-specific UI in its feature; move
it into `src/components` only when it has a genuinely shared contract.

Every time a component is added, add an entry here **in the same change**. This
includes shared UI primitives, feature components, cards, and route-sized views.
For a rename, move, deletion, or material prop/API change, update or remove its
entry. Each entry should state its export name, source path, purpose, important
props or variants, and import boundary. Update the owning `index.ts` as required
by [module index rules](module-indexes.md). Do not document a component only in
code comments or a PR description.

Use this row format for future entries:

| Component     | Source                                             | Purpose and key props                | Import               |
| ------------- | -------------------------------------------------- | ------------------------------------ | -------------------- |
| `ExampleCard` | `src/features/example/components/example-card.tsx` | Shows an example; `item`, `variant`. | `@/features/example` |

## Shared layout and typography

All components below are exported from `@/components`.

| Component          | Source                           | Purpose and key props                                                                                                                    |
| ------------------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `ContentContainer` | `src/components/page-layout.tsx` | Shared 1360px content width and responsive gutters; `as="div" \| "section"`, `className`. Use within a page, header, footer, or section. |
| `PageContainer`    | `src/components/page-layout.tsx` | Outer page wrapper; `variant="storefront"` renders `<main id="main">`, `variant="dashboard"` renders a padded `<div>`.                   |
| `PageHeader`       | `src/components/page-layout.tsx` | Page heading layout and spacing; `variant="storefront" \| "dashboard"`, `className`.                                                     |
| `PageBreadcrumb`   | `src/components/page-layout.tsx` | Accessible page trail; `label` and ordered `items` with optional `href`. Last item is the current page.                                  |
| `Eyebrow`          | `src/components/typography.tsx`  | Small uppercase label above a heading; accepts paragraph props and `className`.                                                          |
| `PageTitle`        | `src/components/typography.tsx`  | Standard `<h1>`; `variant="storefront" \| "dashboard"`. Keep one page title per view.                                                    |
| `PageDescription`  | `src/components/typography.tsx`  | Muted lead paragraph below a title; accepts paragraph props and `className`.                                                             |
| `SectionTitle`     | `src/components/typography.tsx`  | Standard `<h2>`; `variant="storefront" \| "compact"`.                                                                                    |
| `Paragraph`        | `src/components/typography.tsx`  | Body copy; `size="body" \| "small" \| "caption"`, `muted`, `className`.                                                                  |

Use `@/components/ui` for existing base controls such as `Button`, `Card`,
`Input`, and `Dialog`. When adding a new shared UI control, add a row to this
catalog and export it from both `src/components/ui/index.ts` and
`src/components/index.ts`.

## Shared data tables

All shared table rendering components are exported from `@/components`.

| Component           | Source                          | Purpose and key props                                                                                            | Import         |
| ------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------- |
| `DataTable`         | `src/components/data-table.tsx` | Generic controlled server-sorted table; `columns`, `data`, `sorting`, `onSortingChange`, loading/error messages. | `@/components` |
| `DataTableSkeleton` | `src/components/data-table.tsx` | Route-level table loading placeholder; `columns`, `rows`, `loadingLabel`.                                        | `@/components` |
| `EmptyMessage`      | `src/components/data-table.tsx` | Accessible empty or error message used by table surfaces; `message`.                                             | `@/components` |

## Feature cards

Cards stay in their owning feature and are imported through that feature's
public `index.ts` across feature boundaries.

| Component                | Source                                                           | Purpose and key props                                                        | Import                  |
| ------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------- |
| `ProductCard`            | `src/features/products/components/product-card.tsx`              | Product preview with image, price, favorite/cart actions, and layout choice. | `@/features/products`   |
| `CatalogCategoryCard`    | `src/features/categories/components/catalog-category-card.tsx`   | Category tile with product count and locale-aware link.                      | `@/features/categories` |
| `CategoryFeatureCard`    | `src/features/storefront/components/category-feature-card.tsx`   | Large editorial category feature with image, copy, and link.                 | `@/features/storefront` |
| `CategoryMosaicCard`     | `src/features/storefront/components/category-mosaic-card.tsx`    | Image-led category tile in the homepage mosaic.                              | `@/features/storefront` |
| `CategoryPairCard`       | `src/features/storefront/components/category-pair-card.tsx`      | Paired category promotion tile.                                              | `@/features/storefront` |
| `CategoryStripCard`      | `src/features/storefront/components/category-strip-card.tsx`     | Compact category tile in the homepage strip.                                 | `@/features/storefront` |
| `StorefrontValueCard`    | `src/features/storefront/components/storefront-value-card.tsx`   | Store value or promise in the homepage values section.                       | `@/features/storefront` |
| `CartItemCard`           | `src/features/cart/components/cart-item-card.tsx`                | Cart line item with quantity and remove controls.                            | `@/features/cart`       |
| `CheckoutSectionCard`    | `src/features/checkout/components/checkout-section-card.tsx`     | Bordered checkout section with title, prefix, and content.                   | `@/features/checkout`   |
| `DeliveryOptionCard`     | `src/features/checkout/components/delivery-option-card.tsx`      | Selectable delivery method with description and price.                       | `@/features/checkout`   |
| `SavedAddressChoiceCard` | `src/features/checkout/components/saved-address-choice-card.tsx` | Selectable saved address with default and selected states.                   | `@/features/checkout`   |
| `AddressCard`            | `src/features/account/components/address-card.tsx`               | Saved address summary and actions.                                           | `@/features/account`    |
| `DemoOrderCard`          | `src/features/account/components/demo-order-card.tsx`            | Browser-saved demo order summary.                                            | `@/features/account`    |
| `ProfileSummaryCard`     | `src/features/account/components/profile-summary-card.tsx`       | Profile identity and contact summary.                                        | `@/features/account`    |
| `AuthFormCard`           | `src/features/auth/components/auth-form-card.tsx`                | Shared auth form shell with title and supporting content.                    | `@/features/auth`       |
| `KpiCard`                | `src/features/dashboard/components/kpi-card.tsx`                 | Dashboard metric, value, change, and icon.                                   | `@/features/dashboard`  |

## Other feature components and views

For each new feature component or route-sized view, append a row here. Use the
same format as the feature cards table, and note whether it needs a Client
Component boundary. Existing feature exports are listed in each feature's
`index.ts`; use that entry point when importing from another feature.

| Component                    | Source                                                              | Purpose and key props                                                                              | Import                     |
| ---------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------- |
| `CatalogueFilterPanel`       | `src/features/products/components/catalogue-filter-panel.tsx`       | Client-side catalogue filter sidebar; `basePath`, `result`.                                        | `@/features/products`      |
| `AddressBookFields`          | `src/features/account/components/account-fields.tsx`                | Client-side RHF fields matching the address API; `form`.                                           | Account address book       |
| `TablePageLayout`            | `src/features/dashboard/components/table-page-layout.tsx`           | Dashboard table page frame; `title`, `subtitle`, `actions`, `children`.                            | `@/features/dashboard`     |
| `DashboardTableFilters`      | `src/features/dashboard/components/dashboard-table-filters.tsx`     | Client URL-backed table filter form; filter definitions, RHF `form`, submit/reset callbacks.       | `@/features/dashboard`     |
| `CustomPagination`           | `src/features/dashboard/components/custom-pagination.tsx`           | Pagination rendered outside the table; page, page count, page size, summary, and change callbacks. | `@/features/dashboard`     |
| `DashboardUsersView`         | `src/features/users/views/dashboard-users-view.tsx`                 | Route-sized users table composition; Client Component.                                             | `@/features/users`         |
| `DashboardProductsView`      | `src/features/products/views/dashboard-products-view.tsx`           | Route-sized products table composition; Client Component.                                          | `@/features/products`      |
| `DashboardOrdersView`        | `src/features/orders/views/dashboard-orders-view.tsx`               | Route-sized orders table composition; Client Component.                                            | `@/features/orders`        |
| `DashboardCategoriesView`    | `src/features/categories/views/dashboard-categories-view.tsx`       | Route-sized categories table composition; Client Component.                                        | `@/features/categories`    |
| `DashboardBrandsView`        | `src/features/brands/views/dashboard-brands-view.tsx`               | Route-sized brands table composition; Client Component.                                            | `@/features/brands`        |
| `DashboardSubcategoriesView` | `src/features/subcategories/views/dashboard-subcategories-view.tsx` | Route-sized subcategories table composition; Client Component.                                     | `@/features/subcategories` |
| `DashboardReviewsView`       | `src/features/reviews/views/dashboard-reviews-view.tsx`             | Route-sized reviews table composition; Client Component.                                           | `@/features/reviews`       |
| `DashboardCouponsView`       | `src/features/coupons/views/dashboard-coupons-view.tsx`             | Route-sized coupons table composition; Client Component.                                           | `@/features/coupons`       |
| `DashboardContactsView`      | `src/features/contacts/views/dashboard-contacts-view.tsx`           | Route-sized contact messages table composition; Client Component.                                  | `@/features/contacts`      |
| `DashboardGovernmentsView`   | `src/features/governments/views/dashboard-governments-view.tsx`     | Route-sized governorates table composition; Client Component.                                      | `@/features/governments`   |
| `DashboardCitiesView`        | `src/features/cities/views/dashboard-cities-view.tsx`               | Route-sized cities table composition; Client Component.                                            | `@/features/cities`        |
