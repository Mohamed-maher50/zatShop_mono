# zat web app

Run the API and web app from the repository root with `pnpm dev`. The web app
uses port `3002` and calls the API at `http://localhost:8000/api/v1` by default.

## Environment setup

Set these variables for the web app in `apps/web/.env.local` during local
development, or in the deployment environment:

```text
NEXTAUTH_SECRET=<a stable random secret of at least 32 bytes>
NEXTAUTH_URL=http://localhost:3002
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
SITE_URL=http://localhost:3002
CONTACT_EMAIL=<public support email>
CONTACT_PHONE=<public support phone>
CONTACT_LOCATION=<public business location>
CONTACT_HOURS=<public opening hours>
```

Set `NEXTAUTH_URL` to the deployed web origin outside local development. The
optional `SITE_URL` sets the canonical origin in `sitemap.xml` and `robots.txt`;
it falls back to `NEXTAUTH_URL`, then the Vercel deployment URL. Set it to the
production web origin when a deployment has multiple hostnames.

The API requires its own database, JWT, and SMTP configuration; see
`apps/api/ENVIRONMENT.md`. Password recovery sends a six-digit email code.

The `CONTACT_*` values appear on the public contact page. Each field is optional;
unset fields are hidden instead of showing sample business details. Configure
these variables in the web deployment environment as well as local development.

Google sign-in is optional. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
for the web app and register its `/api/auth/callback/google` URL with Google.
Use the same Google client ID in the API's `GOOGLE_CLIENT_ID`. The sign-in page
only shows the Google button when the provider is configured.
