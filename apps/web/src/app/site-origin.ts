export function getSiteOrigin(): string {
  const configured =
    process.env.SITE_URL ??
    process.env.NEXTAUTH_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    "http://localhost:3002";
  const url = new URL(
    configured.startsWith("http://") || configured.startsWith("https://")
      ? configured
      : `https://${configured}`,
  );
  return url.origin;
}
