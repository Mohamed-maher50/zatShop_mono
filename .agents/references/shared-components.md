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

| Component          | Source                            | Purpose and key props                                                                                                                    |
| ------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `ContentContainer` | `src/components/page-layout.tsx`  | Shared 1360px content width and responsive gutters; `as="div" \| "section"`, `className`. Use within a page, header, footer, or section. |
| `PageContainer`    | `src/components/page-layout.tsx`  | Outer page wrapper; `variant="storefront"` renders `<main id="main">`, `variant="dashboard"` renders a padded `<div>`.                   |
| `PageLoading`      | `src/components/page-loading.tsx` | Minimal, accessible route loading state; `label`.                                                                                        |
| `PageHeader`       | `src/components/page-layout.tsx`  | Page heading layout and spacing; `variant="storefront" \| "dashboard"`, `className`.                                                     |
| `PageBreadcrumb`   | `src/components/page-layout.tsx`  | Accessible page trail; `label` and ordered `items` with optional `href`. Last item is the current page.                                  |
| `Eyebrow`          | `src/components/typography.tsx`   | Small uppercase label above a heading; accepts paragraph props and `className`.                                                          |
| `PageTitle`        | `src/components/typography.tsx`   | Standard `<h1>`; `variant="storefront" \| "dashboard"`. Keep one page title per view.                                                    |
| `PageDescription`  | `src/components/typography.tsx`   | Muted lead paragraph below a title; accepts paragraph props and `className`.                                                             |
| `SectionTitle`     | `src/components/typography.tsx`   | Standard `<h2>`; `variant="storefront" \| "compact"`.                                                                                    |
| `Paragraph`        | `src/components/typography.tsx`   | Body copy; `size="body" \| "small" \| "caption"`, `muted`, `className`.                                                                  |

Use `@/components/ui` for existing base controls such as `Button`, `Card`,
`Input`, and `Dialog`. When adding a new shared UI control, add a row to this
catalog and export it from `src/components/ui/index.ts`.

`DirectionProvider` (`src/components/ui/direction.tsx`, exported through
`@/components/ui`) supplies the locale's `direction="ltr" | "rtl"`. Keep the
workspace override for `@radix-ui/react-direction`: every Radix primitive must
read the same React context. Portal content inherits that direction explicitly,
with caller-provided `dir` taking precedence. Use logical spacing and alignment
for reading order; retain physical coordinates for centering and `side="left"
| "right"` positioning. `components.json` enables RTL for future additions.

Run `pnpm --filter web test:ui` for browser regressions covering direction,
portals, switch geometry, and keyboard navigation. Install Chromium once with
`pnpm --filter web exec playwright install chromium`, or set
`PLAYWRIGHT_CHANNEL=msedge` to use installed Microsoft Edge.

## Shared data tables

All shared table rendering components are exported from `@/components`.

| Component           | Source                          | Purpose and key props                                                                                            | Import         |
| ------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------- |
| `DataTable`         | `src/components/data-table.tsx` | Generic controlled server-sorted table; `columns`, `data`, `sorting`, `onSortingChange`, loading/error messages. | `@/components` |
| `DataTableSkeleton` | `src/components/data-table.tsx` | Route-level table loading placeholder; `columns`, `rows`, `loadingLabel`.                                        | `@/components` |
| `EmptyMessage`      | `src/components/data-table.tsx` | Accessible empty or error message used by table surfaces; `message`.                                             | `@/components` |

## Feature cards

| Component     | Source                                              | Purpose and key props                                                | Import                |
| ------------- | --------------------------------------------------- | -------------------------------------------------------------------- | --------------------- |
| `ContactForm` | `src/features/contacts/components/contact-form.tsx` | Submits a public contact message; `subjects` from the API.           | `@/features/contacts` |
| `ContactView` | `src/features/contacts/views/contact-view.tsx`      | Public contact page layout; `subjects` and optional contact details. | `@/features/contacts` |

Cards stay in their owning feature and are imported through that feature's
public `index.ts` across feature boundaries.

| Component                   | Source                                                              | Purpose and key props                                                                                                                                | Import                       |
| --------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `ProductCard`               | `src/features/products/components/product-card.tsx`                 | Product preview with image, price, account favorite/cart actions, optional detail `href`, and layout choice.                                         | `@/features/products`        |
| `SearchCatalogueResults`    | `src/features/products/components/search-catalogue-results.tsx`     | API-backed search controls, result cards, and URL-driven pagination; `result`. Client component.                                                     | `@/features/products`        |
| `ProductDetailSkeleton`     | `src/features/products/components/product-detail-skeleton.tsx`      | Minimal loading shell for the product detail route.                                                                                                  | `@/features/products`        |
| `FavoritesSkeleton`         | `src/features/favorites/components/favorites-skeleton.tsx`          | Animated product grid placeholder while the account wishlist loads.                                                                                  | `@/features/favorites`       |
| `ProductGallery`            | `src/features/products/components/product-gallery.tsx`              | Product cover and selectable thumbnails; `title`, `images`. Client component.                                                                        | `@/features/products`        |
| `ProductPurchaseActions`    | `src/features/products/components/product-purchase-actions.tsx`     | Quantity, cart, and favourite actions; product ID, title, image, price, stock. Client component.                                                     | `@/features/products`        |
| `ProductDetailView`         | `src/features/products/views/product-detail-view.tsx`               | Route-sized minimal product details; `product`, `productId`, `relatedProducts`.                                                                      | `@/features/products`        |
| `ProductReviews`            | `src/features/reviews/components/product-reviews.tsx`               | Product review carousel and authenticated submission form; `productId`.                                                                              | `@/features/reviews`         |
| `RelatedProducts`           | `src/features/products/server/related-products.tsx`                 | Server-rendered same-category products; `categoryId`, `currentProductId`.                                                                            | `@/features/products/server` |
| `CatalogCategoryCard`       | `src/features/categories/components/catalog-category-card.tsx`      | Category tile with product count and locale-aware link.                                                                                              | `@/features/categories`      |
| `CategoryFeatureCard`       | `src/features/storefront/components/category-feature-card.tsx`      | Large editorial category feature with image, copy, and link.                                                                                         | `@/features/storefront`      |
| `CategoryMosaicCard`        | `src/features/storefront/components/category-mosaic-card.tsx`       | Full-image homepage category card; `category`, `index`, localized `name` and `description`.                                                          | `@/features/storefront`      |
| `CategoryStripCard`         | `src/features/storefront/components/category-strip-card.tsx`        | Uploaded category image shown as a compact icon; `category`, `locale`, `name`.                                                                       | `@/features/storefront`      |
| `StorefrontValueCard`       | `src/features/storefront/components/storefront-value-card.tsx`      | Store value or promise in the homepage values section.                                                                                               | `@/features/storefront`      |
| `CartItemCard`              | `src/features/cart/components/cart-item-card.tsx`                   | Cart line item with quantity and remove controls.                                                                                                    | `@/features/cart`            |
| `CheckoutSectionCard`       | `src/features/checkout/components/checkout-section-card.tsx`        | Bordered checkout section with title, prefix, and content.                                                                                           | `@/features/checkout`        |
| `CheckoutProgress`          | `src/features/checkout/components/checkout-progress.tsx`            | Shared delivery, review, and complete progress steps; `current`.                                                                                     | `@/features/checkout`        |
| `CheckoutAddressChoiceCard` | `src/features/checkout/components/checkout-address-choice-card.tsx` | Selectable saved API address card; `address`, `id`, `selected`, `defaultLabel`.                                                                      | `@/features/checkout`        |
| `AddressCard`               | `src/features/account/components/address-card.tsx`                  | OpenAPI-backed saved address summary with edit, default, and delete actions.                                                                         | `@/features/account`         |
| `OrderCard`                 | `src/features/account/components/order-card.tsx`                    | API order summary with snapshot items, payment/delivery states, and total; `order: AccountOrder`.                                                    | `@/features/account`         |
| `UserOrders`                | `src/features/account/components/user-orders.tsx`                   | Authenticated personal orders via `apiQuery`; `userId`, pagination, loading/error/retry/empty states.                                                | `@/features/account`         |
| `ProfileSummaryCard`        | `src/features/account/components/profile-summary-card.tsx`          | Compact profile identity row with avatar, name, and email; wraps long values and supports RTL. Props: `initials`, `name`, `email`, optional `image`. | `@/features/account`         |
| `ChangePasswordForm`        | `src/features/account/components/change-password-form.tsx`          | Changes the signed-in user's password and renews their session; `email`.                                                                             | `@/features/account`         |
| `KpiCard`                   | `src/features/dashboard/components/kpi-card.tsx`                    | Dashboard metric, value, change, and icon.                                                                                                           | `@/features/dashboard`       |

## Other feature components and views

`ProfileDetailsSection` (`src/features/account/components/profile-details-section.tsx`, exported through `@/features/account`) owns the personal-details form and its submission hook; loaded only when the details tab is active. No props.

`ProfileView` takes `cities` and `governments`; tab selection is controlled by the `tab` URL parameter through nuqs with shallow push history. Details, addresses, orders and password modules load on activation. Unknown/missing tab values fall back to details; browser Back/Forward and refresh restore selection. The old `initialTab` prop is removed.

| Component                    | Source                                                                | Purpose and key props                                                                                                                                                                                                                                                     | Import                  |
| ---------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `LazyHomeSection`            | `src/features/storefront/components/lazy-home-section.tsx`            | Loads product cards and their requests, or the values section, once within 400px of the viewport. `kind="collection"` takes `query`, `title`, `variant`; `kind="values"` takes no data. Manual loading supports keyboard users and browsers without IntersectionObserver. | `@/features/storefront` |
| `CollectionProductsSkeleton` | `src/features/storefront/components/collection-products-skeleton.tsx` | Reserves card space before loading; `count`, `variant="grid" \| "rail" \| "compact"`.                                                                                                                                                                                     | `@/features/storefront` |

`CollectionSection` now renders server-side headings and delegates product loading to `LazyHomeSection`; it does not fetch products during the home render. `CollectionProducts.firstPage` is optional: without it, the existing infinite query loads the first page on mount, with loading, retry, and empty states. The hero and category strip remain server-rendered immediately.

`DashboardContactActions` accepts optional `onStatusChange(id, status | null)` to project an in-flight status change into the owning table without mutating confirmed dashboard query data. The table restores the server row if the request fails.

`StorefrontAccountMenu` (`src/features/storefront/components/storefront-account-menu.tsx`, exported from `@/features/storefront`) is the client account dropdown: session avatar with icon fallback, profile/story links, and authenticated sign-out. No props.

For each new feature component or route-sized view, append a row here. Use the
same format as the feature cards table, and note whether it needs a Client
Component boundary. Existing feature exports are listed in each feature's
`index.ts`; use that entry point when importing from another feature.

| Component                          | Source                                                                          | Purpose and key props                                                                                                                   | Import                         |
| ---------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `AuthFormShell`                    | `src/features/auth/components/auth-form-shell.tsx`                              | Shared auth heading and spacing; `title`, `description`, `children`.                                                                    | `@/features/auth`              |
| `AccountActivationForm`            | `src/features/auth/components/public/account-activation-form.tsx`               | Activates a pending account with its email code and registration ticket; resend, localized navigation, and checkout return.             | `@/features/auth`              |
| `AuthPageLayout`                   | `src/features/auth/components/auth-page-layout.tsx`                             | Server-rendered auth form and image layout; `children`, `fullHeight`.                                                                   | `@/features/auth/server`       |
| `StorefrontLogout`                 | `src/features/storefront/components/storefront-logout.tsx`                      | Authenticated storefront sign-out button; `locale`. Client component.                                                                   | `@/features/storefront`        |
| `CashCheckoutView`                 | `src/features/checkout/views/cash-checkout-view.tsx`                            | Authenticated cash checkout; receives server-loaded `cities` and `governments`. Client component.                                       | `@/features/checkout`          |
| `CheckoutView`                     | `src/features/checkout/views/checkout-view.tsx`                                 | Checkout auth gate; passes server-loaded `cities` and `governments` to the cash view.                                                   | `@/features/checkout`          |
| `ProfileView`                      | `src/features/account/views/profile-view.tsx`                                   | Account profile tabs; receives server-loaded location options for the address book.                                                     | `@/features/account`           |
| `AddressBook`                      | `src/features/account/components/address-book.tsx`                              | Saved address editor; receives server-loaded `cities` and `governments`.                                                                | `@/features/account`           |
| `DashboardOrderActions`            | `src/features/orders/components/dashboard-order-actions.tsx`                    | Confirm paid and delivered order status changes; `order`. Client component.                                                             | `@/features/orders`            |
| `DashboardContactActions`          | `src/features/contacts/components/dashboard-contact-actions.tsx`                | Edit message details, change status, and confirm deletion; `contact`. Client component.                                                 | `@/features/contacts`          |
| `DashboardReviewDeleteDialog`      | `src/features/reviews/components/dashboard-review-delete-dialog.tsx`            | Confirm deletion of a review; `review`. Client component.                                                                               | `@/features/reviews`           |
| `DashboardProductActions`          | `src/features/products/components/dashboard-product-actions.tsx`                | Edit link and confirmed delete for a product; `product`. Client component.                                                              | `@/features/products`          |
| `DashboardProductEditorView`       | `src/features/products/views/dashboard-product-editor-view.tsx`                 | Route-sized create/edit product form with image uploads; `productId`. Client component.                                                 | `@/features/products`          |
| `DashboardUserDialog`              | `src/features/users/components/dashboard-user-dialog.tsx`                       | Create or edit a user; `user` selects edit mode and hides password fields. Client component.                                            | `@/features/users`             |
| `DashboardUserDeleteDialog`        | `src/features/users/components/dashboard-user-delete-dialog.tsx`                | Confirm deleting a user; `user`. Client component.                                                                                      | `@/features/users`             |
| `DashboardSubcategoryDialog`       | `src/features/subcategories/components/dashboard-subcategory-dialog.tsx`        | Create or edit a subcategory with a parent category selector; `subcategory`. Client component.                                          | `@/features/subcategories`     |
| `DashboardSubcategoryDeleteDialog` | `src/features/subcategories/components/dashboard-subcategory-delete-dialog.tsx` | Confirm deleting a subcategory; `subcategory`. Client component.                                                                        | `@/features/subcategories`     |
| `DashboardBrandDialog`             | `src/features/brands/components/dashboard-brand-dialog.tsx`                     | Create or edit a brand with optional replacement image; `brand`. Client component.                                                      | `@/features/brands`            |
| `DashboardBrandDeleteDialog`       | `src/features/brands/components/dashboard-brand-delete-dialog.tsx`              | Confirm deleting a brand; `brand`. Client component.                                                                                    | `@/features/brands`            |
| `DashboardCategoryDialog`          | `src/features/categories/components/dashboard-category-dialog.tsx`              | Create or edit a category with optional replacement image; `category`. Client component.                                                | `@/features/categories`        |
| `DashboardCategoryDeleteDialog`    | `src/features/categories/components/dashboard-category-delete-dialog.tsx`       | Confirm deleting a category; `category`. Client component.                                                                              | `@/features/categories`        |
| `DashboardCouponDialog`            | `src/features/coupons/components/dashboard-coupon-dialog.tsx`                   | Create or edit a coupon with one form; `coupon` selects edit mode. Client component.                                                    | `@/features/coupons`           |
| `DashboardCouponDeleteDialog`      | `src/features/coupons/components/dashboard-coupon-delete-dialog.tsx`            | Confirm deleting a coupon; `coupon`. Client component.                                                                                  | `@/features/coupons`           |
| `DashboardGovernmentDialog`        | `src/features/governments/components/dashboard-government-dialog.tsx`           | Create or edit a governorate with its code and shipping price; `government` selects edit mode. Client component.                        | `@/features/governments`       |
| `DashboardGovernmentDeleteDialog`  | `src/features/governments/components/dashboard-government-delete-dialog.tsx`    | Confirm deleting a governorate; `government`. Client component.                                                                         | `@/features/governments`       |
| `DashboardCityDialog`              | `src/features/cities/components/dashboard-city-dialog.tsx`                      | Create or edit a city; `city` selects edit mode and `governments` supplies server-loaded choices.                                       | `@/features/cities`            |
| `DashboardCityDeleteDialog`        | `src/features/cities/components/dashboard-city-delete-dialog.tsx`               | Confirm deleting a city; `city`. Client component.                                                                                      | `@/features/cities`            |
| `CatalogueFilterPanel`             | `src/features/products/components/catalogue-filter-panel.tsx`                   | Client-side catalogue filter sidebar; `basePath`, `result`.                                                                             | `@/features/products`          |
| `CollectionSection`                | `src/features/storefront/server/collection-section.tsx`                         | Server-rendered heading with viewport-triggered product loading; `query`, `variant`.                                                    | `@/features/storefront/server` |
| `CollectionProducts`               | `src/features/storefront/components/collection-products.tsx`                    | Client collection cards, initial loading/retry/empty states and infinite pagination; optional `firstPage`, `query`, `title`, `variant`. | `@/features/storefront`        |
| `CategoryStrip`                    | `src/features/storefront/components/category-strip.tsx`                         | Server-rendered shadcn category carousel; accepts `categories` and optional `error`.                                                    | `@/features/storefront`        |
| `CategoryStripSkeleton`            | `src/features/storefront/components/category-strip-skeleton.tsx`                | Category-strip loading placeholder; accepts localized `loadingLabel`.                                                                   | `@/features/storefront`        |
| `StorefrontCategoryView`           | `src/features/categories/views/storefront-category-view.tsx`                    | Server view for MongoDB-backed category product listings; `category`, `locale`, `products`, `error`.                                    | `@/features/categories`        |
| `AddressBookFields`                | `src/features/account/components/account-fields.tsx`                            | Client-side RHF address fields; `form`, server-loaded `cities` and `governments`.                                                       | Account address book           |
| `ProfileFields`                    | `src/features/account/components/account-fields.tsx`                            | Client-side RHF fields for the signed-in user's OpenAPI-backed profile; `form`.                                                         | `@/features/account`           |
| `TablePageLayout`                  | `src/features/dashboard/components/table-page-layout.tsx`                       | Dashboard table page frame; `title`, `subtitle`, `actions`, `children`.                                                                 | `@/features/dashboard`         |
| `DashboardTableFilters`            | `src/features/dashboard/components/dashboard-table-filters.tsx`                 | Client URL-backed table filter form; filter definitions, RHF `form`, submit/reset callbacks.                                            | `@/features/dashboard`         |
| `CustomPagination`                 | `src/features/dashboard/components/custom-pagination.tsx`                       | Pagination rendered outside the table; page, page count, page size, summary, and change callbacks.                                      | `@/features/dashboard`         |
| `DashboardUsersView`               | `src/features/users/views/dashboard-users-view.tsx`                             | Route-sized users table composition; Client Component.                                                                                  | `@/features/users`             |
| `DashboardProductsView`            | `src/features/products/views/dashboard-products-view.tsx`                       | Route-sized products table composition; Client Component.                                                                               | `@/features/products`          |
| `DashboardOrdersView`              | `src/features/orders/views/dashboard-orders-view.tsx`                           | Route-sized orders table composition; Client Component.                                                                                 | `@/features/orders`            |
| `DashboardCategoriesView`          | `src/features/categories/views/dashboard-categories-view.tsx`                   | Route-sized categories table composition; Client Component.                                                                             | `@/features/categories`        |
| `DashboardBrandsView`              | `src/features/brands/views/dashboard-brands-view.tsx`                           | Route-sized brands table composition; Client Component.                                                                                 | `@/features/brands`            |
| `DashboardSubcategoriesView`       | `src/features/subcategories/views/dashboard-subcategories-view.tsx`             | Route-sized subcategories table composition; Client Component.                                                                          | `@/features/subcategories`     |
| `DashboardReviewsView`             | `src/features/reviews/views/dashboard-reviews-view.tsx`                         | Route-sized reviews table composition; Client Component.                                                                                | `@/features/reviews`           |
| `DashboardCouponsView`             | `src/features/coupons/views/dashboard-coupons-view.tsx`                         | Route-sized coupons table composition; Client Component.                                                                                | `@/features/coupons`           |
| `DashboardContactsView`            | `src/features/contacts/views/dashboard-contacts-view.tsx`                       | Route-sized contact messages table composition; Client Component.                                                                       | `@/features/contacts`          |
| `DashboardGovernmentsView`         | `src/features/governments/views/dashboard-governments-view.tsx`                 | Unpaginated governorates table with local search and sorting; receives server-loaded `governments`.                                     | `@/features/governments`       |
| `DashboardCitiesView`              | `src/features/cities/views/dashboard-cities-view.tsx`                           | Unpaginated cities table with local search and sorting; receives server-loaded `cities` and `governments`.                              | `@/features/cities`            |
