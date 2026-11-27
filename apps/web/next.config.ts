import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import createNextIntlPluginFactory from "next-intl/plugin";

const createNextIntlPlugin = createNextIntlPluginFactory(
  "./src/i18n/request.ts",
);

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
);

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
        protocol: apiOrigin.protocol === "https:" ? "https" : "http",
        hostname: apiOrigin.hostname,
        port: apiOrigin.port,
        pathname: "/products/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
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
