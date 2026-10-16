import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import createNextIntlPluginFactory from "next-intl/plugin";

const createNextIntlPlugin = createNextIntlPluginFactory(
  "./src/features/dashboard/lib/i18n/request.ts",
);

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

export default createNextIntlPlugin({
  reactStrictMode: true,
  transpilePackages: ["@repo/ui"],
  output: "standalone",

  outputFileTracingRoot: path.join(currentDirectory, "../../"),

  logging: {
    fetches: {
      fullUrl: true,
    },
  },
} satisfies NextConfig);
