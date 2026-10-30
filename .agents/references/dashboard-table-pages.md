# Dashboard Table Pages

## Scope

Read this reference whenever a dashboard page displays a server-backed dataset
that is paginated or expected to grow large. Also read the routing, feature
boundary, component catalog, module index, localization, and form references
when the change touches those areas.

## Required composition

Keep the modules separated as follows:

```text
route page
  -> feature dashboard view
       -> TablePageLayout
            -> DataTable
            -> CustomPagination

query-parameter adapter (nuqs)
  -> plain table query values and table state

feature table hook
  -> generated API client query
  -> endpoint columns and direct response values
```

- The route `page.tsx` stays thin. It selects the feature view, loads translated
  copy or route-owned server data when needed, and does not own table columns,
  client table state, or browser data fetching.
- The route-sized feature view composes `TablePageLayout`, page actions, filters,
  `DataTable`, and `CustomPagination`.
- Render `CustomPagination` outside `DataTable` as its sibling in the view.
  `DataTable` must not own pagination UI, pagination state, page count, row
  count, or pagination labels.
- `DataTable` owns only generic table rendering concerns such as columns, rows,
  row identity, loading rows, the empty state, and controlled sorting.

## Query parameters and table state

- Treat the URL as the source of truth for `page`, `limit`, `sort`, `keyword`,
  and resource-specific filters.
- Isolate `nuqs` in a query-parameter adapter hook. A feature table hook must
  never import `nuqs`, `next/navigation`, or otherwise know that its input came
  from the URL.
- The query-parameter adapter translates URL values into plain query values and
  controlled TanStack state. It owns page and page-size changes, sorting
  serialization, keyword/filter updates, and removal of default values from the
  URL.
- Reset `page` to the first page when sorting, page size, keyword, or a filter
  changes. Clamp page navigation to valid positive page numbers.
- Prefer `history: "replace"` for dashboard table state so routine table
  interactions do not create noisy browser history entries.

The interface between the URL adapter and a feature table hook is a plain,
explicit object:

```ts
export interface UsersTableQuery {
  keyword?: string;
  limit: number;
  page: number;
  sort?: string;
}
```

Do not pass a `nuqs` return value, router object, or broad search-parameter bag
across this seam.

## Feature table hooks

- Create one endpoint-specific hook for each large table, for example
  `useUsersTable`, `useOrdersTable`, or `useProductsTable`.
- The hook accepts translated column labels and a plain endpoint query object.
  It owns the endpoint call, endpoint-specific columns, and exposure of direct
  response values.
- Call the generated OpenAPI React Query client exported by
  `src/lib/tanstask.lib.ts` directly from the hook.
- Use generated schema types such as `components["schemas"]["User"]`. Do not
  duplicate the endpoint response or row type by hand.
- Do not add response transformation layers such as `toUserResponse`,
  `mapUsersResponse`, table DTO wrappers, or pass-through fetch modules. Read
  the generated response directly:

```ts
return {
  columns,
  error: usersQuery.error,
  fetching: usersQuery.isFetching,
  loading: usersQuery.isPending,
  pageCount: usersQuery.data?.paginationResult?.numberOfPages ?? 0,
  rowCount: usersQuery.data?.results ?? 0,
  rows: usersQuery.data?.data ?? [],
};
```

- Request serialization required by an external endpoint belongs at the
  endpoint call seam. It is not a reason to introduce a response mapper.
- Do not create a generic catch-all resource-fetching hook merely to remove a
  few repeated query lines. Keep endpoint knowledge local to its feature hook.

## View example

```tsx
export function DashboardUsersView({ labels, subtitle, title }: Props) {
  const tableParams = useDataTableQueryParams();
  const usersTable = useUsersTable({
    labels,
    query: tableParams.query,
  });

  return (
    <TablePageLayout title={title} subtitle={subtitle}>
      <div className="flex flex-col gap-4">
        <DataTable
          columns={usersTable.columns}
          data={usersTable.rows}
          emptyMessage={labels.empty}
          getRowId={(user, index) => user._id ?? `${user.email}-${index}`}
          loading={usersTable.loading}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />

        <CustomPagination
          disabled={usersTable.fetching}
          nextLabel={labels.next}
          onPageChange={tableParams.setPage}
          page={tableParams.page}
          pageCount={usersTable.pageCount}
          previousLabel={labels.previous}
        />
      </div>
    </TablePageLayout>
  );
}
```

Keep every prop explicit at these seams. Do not replace the calls above with
broad object spreads that obscure which module owns each value.

## Expected feature shape

```text
src/features/users/
|- components/
|  `- add-user-button.tsx
|- hooks/
|  `- use-users-table.tsx
|- views/
|  `- dashboard-users-view.tsx
`- index.ts
```

Publish client-safe hooks, views, types, and components through the feature's
root `index.ts`. Import other features only through their public entry points.

## Verification

- Verify that changing page, page size, sorting, keyword, and filters updates
  the URL and issues the expected endpoint query.
- Verify that sorting or filtering resets the page to one.
- Verify loading, empty, error, one-page, and multi-page results.
- Verify browser back/forward behavior matches the selected history mode.
- Run focused type checking and the relevant tests without modifying generated
  API schema files by hand.
