import { NextConfig } from "next";

const path = require("path");

module.exports = {
  reactStrictMode: true,
  transpilePackages: ["@repo/ui"],
  output: "standalone",

  outputFileTracingRoot: path.join(__dirname, "../../"),

  logging: {
    fetches: {
      fullUrl: true,
    },
  },
} satisfies NextConfig;
