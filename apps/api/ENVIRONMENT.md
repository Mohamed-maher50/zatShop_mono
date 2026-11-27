# API environment variables

The API loads environment variables from `.env` in the normal server and serverless entrypoints. Tests set their required values in `test/api.integration.test.js`.

## Required at startup

- `DB_URI` - MongoDB connection string.
- `GOOGLE_CLIENT_ID` - Google OAuth client ID used by `POST /api/v1/auth/google`.
- `JWT_SECRET` - Secret used to sign and verify JWTs.
- `JWT_EXPIRES_IN` - JWT lifetime passed to `jsonwebtoken`, for example `1h`.
- `STRIPE_SECRET_KEY` - Stripe API key.
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret for `/webhook-checkout`.

## Required when sending password reset email

- `EMAIL_HOST` - SMTP host.
- `EMAIL_PORT` - Positive integer SMTP port.
- `EMAIL_USERNAME` - SMTP username.
- `EMAIL_PASSWORD` - SMTP password.

## Optional

- `NODE_ENV` - `development`, `production`, or `test`.
- `PORT` - HTTP listen port. Defaults to `8000`; non-numeric values are passed through for Node named-pipe compatibility.
- `TRUSTED_PROXIES` - Comma-separated proxy IP addresses/CIDRs trusted to set the client address, for example `loopback` for a local reverse proxy. Defaults to no trusted proxies. Set only the actual proxies in your deployment; authentication limits use the resulting client IP.
- `STRIPE_SUCCESS_URL` - Checkout success and cancel URL. Defaults to `http://localhost:3000`.

All runtime reads should go through `config/env.ts` so missing required values fail with one clear error.
