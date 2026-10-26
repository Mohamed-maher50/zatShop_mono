# Password reset contract

1. `POST /api/v1/auth/forgotPasswords` accepts `{ email }` and sends a six-digit code.
2. `POST /api/v1/auth/verifyResetCode` now requires `{ email, resetCode }`.
   A successful response is `{ status: "Success", resetToken }`. Verification
   consumes the email code; it cannot be exchanged again.
3. `PUT /api/v1/auth/resetPassword` now requires
   `{ email, resetToken, newPassword, passwordConfirm }` and returns `{ token }`.

Clients must keep the returned resetToken for the final step. Email and a new
password alone no longer authorize a reset. The token is bound to that account,
expires at the original ten-minute code deadline, is stored only as a SHA-256
digest, and is consumed atomically with the password update. A wrong, expired,
or already-used token returns 400. Request a new email code to start over.

Disabled accounts cannot log in through passwords or Google, reset their
password, or use existing access tokens. Invalid and expired access tokens
return 401.
