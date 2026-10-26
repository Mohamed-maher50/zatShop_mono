# Account deletion and password administration

`DELETE /api/v1/users/deleteMe` soft-deletes the authenticated account by setting
`isDeleted: true`. Deploy this module together with `codex/fix-auth-password-reset`,
which rejects deleted accounts during password/Google login, reset, and JWT
authentication. Both branches are based on master and can be merged in either
order, but the auth fix is required to revoke a deleted account's access.

`PUT /api/v1/users/change-password/:id` requires administrator authentication
and the target account's current password. Customers change their own password
through the existing authenticated `/changeMyPassword` endpoint.
