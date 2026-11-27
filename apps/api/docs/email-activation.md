# Email account activation

Public email/password signup creates an account with
`emailVerificationRequired: true`, returns no authentication token, and requests
an activation email. The response includes `verificationRequired` and
`emailSent` plus a limited `activationToken`; mail delivery failure never grants access. SMTP acceptance does not
guarantee inbox delivery.

Activation codes use the existing cryptographic six-digit generator, are stored
as SHA-256 hashes, expire in ten minutes, and never appear in API responses or
user JSON. `POST /auth/activate` requires the email, code and `activationToken`.
The signed ticket expires in 30 minutes, has a dedicated audience and is bound
to the account and current password hash. It has no API access-token ID claim.
Signup and correct password login for a pending account issue tickets. The
email code alone cannot activate an unsolicited registration.
An atomic conditional update consumes the code once; concurrent
activation, password recovery and resend cannot reuse obsolete proof.

The web signup flow navigates to the localized activation form. It keeps only
email and an allowed return path in the URL; it never stores the password in
URLs or browser storage. Only the scoped ticket is kept in sessionStorage,
matched to the email and cleared after success. The OTP form has no password
field. A NextAuth activation provider validates the ticket/code with the API and
establishes the session from the resulting identity and access token. Missing or
expired tickets return to sign-in; correct password login obtains a fresh ticket.
Correct credentials for a pending account return `403 EMAIL_NOT_VERIFIED` and
open the activation screen. Protected API routes also reject pending accounts.

Resend rotates the code only for pending, non-deleted accounts and returns a
generic acknowledgement for all addresses. MongoDB-backed budgets allow five
activation attempts per account and thirty per IP in ten minutes; email resend
allows three per account and ten per IP in fifteen minutes. Codes and raw SMTP
errors are never logged.

Existing accounts keep their prior access: the new requirement defaults to
false and is explicitly enabled by public signup. This is not a retrospective
claim that legacy email ownership has been verified. Admin-provisioned accounts
retain existing provisioning behavior. Verified Google identities get a
verification timestamp. When verified Google ownership claims a pending local
registration, its unverified password is removed. The owner may subsequently
set a password through email recovery.

Password recovery is an alternate ownership proof: a successful email reset
sets a new owner-chosen password, activates a pending account, consumes all
outstanding activation/reset codes, and revokes old JWTs. Merely requesting or
checking a reset code does not activate an account.

Deploy the API, shared schemas and web changes together. Signup's `201` body
changes from an authenticated user to `SignupPendingResponse`. Existing
`AuthResponse` remains the login/Google contract. Configure SMTP as described in
`../ENVIRONMENT.md`; no real SMTP configuration or credentials are committed.

Tests: `pnpm --filter @repo/api test:auth`; browser activation tests use
`AUTH_TEST_WEB_URL` and optional `PLAYWRIGHT_CHANNEL=msedge`. MongoDB and mail
delivery are isolated in the API tests; browser network boundaries use fixtures.
