import createNextIntlPlugin from "next-intl/plugin";
/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: "res.cloudinary.com",
      },
    ],
  },
};
const withNextIntl = createNextIntlPlugin({
  requestConfig: "./lib/i18n/request.ts",

  experimental: {
    messages: {
      path: "./messages",
      format: "json",
      locales: "infer",
    },
  },
});

export default withNextIntl(nextConfig);
