import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import createNextIntlPluginFactory from "next-intl/plugin";

const createNextIntlPlugin = createNextIntlPluginFactory(
  "./src/i18n/request.ts",
);

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

export default createNextIntlPlugin({
  reactStrictMode: true,
  cacheComponents: true,
  experimental: {
    // Leave room for the backend's 5 MiB image limit and multipart fields.
    serverActions: { bodySizeLimit: "6mb" },
  },
  transpilePackages: ["@repo/ui"],
  output: "standalone",

  outputFileTracingRoot: path.join(currentDirectory, "../../"),

  logging: {
    fetches: {
      fullUrl: true,
    },
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
} satisfies NextConfig);
