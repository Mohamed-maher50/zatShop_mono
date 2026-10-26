# Backend security fixes

All module branches start from master commit `a39a349` and contain only their
module's changes and focused tests:

- `codex/fix-category-bulk-delete`: admin-only category bulk deletion.
- `codex/fix-brand-bulk-delete`: admin-only brand bulk deletion.
- `codex/fix-order-authorization`: customer ownership and staff-only mutations.
- `codex/fix-auth-password-reset`: account-bound one-time reset token, deleted
  account rejection, JWT error status and signup password-hash protection.
- `codex/fix-user-account-deletion`: soft deletion and authenticated password
  administration. Requires the auth branch for deleted-account access rejection.
- `codex/fix-payment-webhook-body`: raw webhook parsing before JSON middleware.

Merge `codex/fix-api-validation-checks` after the module branches. It repairs
checkout shipping fixtures and pre-existing lint errors, and changes the old
integration tests that asserted unsafe behavior to assert the new policies.
Module branches can be reviewed independently; merge all fixes before deploying.

The reset API contract changes are documented in `password-reset.md` on the auth
branch and in OpenAPI. Clients must send email with code verification, retain
the returned resetToken, and submit it in the final password reset request.
