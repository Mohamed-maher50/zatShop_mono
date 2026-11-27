# Authentication security

Google login verifies signature, issuer, audience and expiry using Google's SDK,
requires a verified email and a subject, and persists that subject in a unique
sparse `googleSub` index. Subsequent login uses the subject even if the provider
email changes. Existing email accounts can be linked automatically only when
Google is authoritative: verified Gmail or Google Workspace. Other existing
email collisions are rejected and require independent account verification.
Unlinked external-email users can still use password login/recovery. Existing
linked subjects cannot be replaced through an email collision.

Deleted accounts are rejected during password/Google login, reset, and JWT
authentication. Password reset consumes the code and updates the password in one
database operation. Password changes invalidate older JWTs, including those
issued earlier in the same second. New JWTs carry a millisecond issuance time;
legacy JWTs use their standard `iat` for compatibility.

Reset-code verification requires both email and code. The shared Zod schema,
web verification form and OpenAPI request reflect this contract. Forgot-password
requests return a generic acknowledgement for unavailable accounts.

Authentication attempts use shared MongoDB counters with unique bucket indexes
and TTL cleanup. Windows are fixed; counts include successful requests.

| Operation                                | Window     | Per client IP | Per normalized email |
| ---------------------------------------- | ---------- | ------------- | -------------------- |
| Password login                           | 15 minutes | 30            | 10                   |
| Google login                             | 15 minutes | 30            | —                    |
| Signup                                   | 60 minutes | 10            | 3                    |
| Request reset email                      | 15 minutes | 10            | 3                    |
| Verify code and reset password, combined | 10 minutes | 30            | 5                    |

IPv6 addresses share a /64 budget. Exceeded limits return `429` with
`Retry-After`. Configure `TRUSTED_PROXIES` only for actual deployment proxies;
arbitrary forwarded client headers are not trusted by default. The application
needs permission to create the auth counter collection and its indexes.

User JSON excludes password hashes, reset secrets, deletion state and Google
subjects. Database startup never logs its connection URI. Existing logs may
already contain database credentials; rotate exposed credentials and handle log
retention through the deployment's normal access controls.

Run the auth regression tests with Jest: `test/auth-hardening.test.js` and
`test/password-reset-route.test.js`.

References: [Google identity verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token),
[OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).

New public email/password registrations require email activation. See [email activation](email-activation.md) for pending-account access rules, migration behavior, SMTP configuration and activation/resend attempt budgets.
