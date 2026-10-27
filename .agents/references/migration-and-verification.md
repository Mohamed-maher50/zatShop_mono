# Incremental Migration and Verification

## Scope

Use this reference when moving legacy code toward the feature-first structure,
or when deciding what to verify before completing a change.

## Migration sequence

1. Identify whether the route is public or dashboard-only.
2. Create the feature's public `index.ts` and, when needed, server-only
   `server/index.ts`. Keep an existing `server.ts` as a compatibility entry point.
3. Move route-sized compositions to `views/` and reusable domain UI to
   `components/`.
4. Move queries, mutations, repositories, and actions to `server/`; add
   `import "server-only"` where required.
5. Add schemas at external input boundaries.
6. Reduce route files to route concerns and use feature public APIs.
7. Replace deep imports in consumers.
8. Remove legacy code only after all consumers have migrated.

Temporary compatibility re-exports are acceptable at an old public import
location when marked with a removal note. They must never make server code
available to a client consumer.

## Completion checklist

- [ ] The route is thin and belongs to the intended public/dashboard surface.
- [ ] New domain code belongs to an explicit feature.
- [ ] Feature APIs have named exports and do not use `export *`.
- [ ] Server code is isolated and not imported by client code.
- [ ] External input is schema-validated with a schema-derived type.
- [ ] Cross-feature imports use published public APIs only.
- [ ] Localization changes preserve matching locale shapes and key casing.
- [ ] Run the smallest relevant type check, tests, lint, and build command.
- [ ] Exercise changed public and authenticated paths where applicable.
