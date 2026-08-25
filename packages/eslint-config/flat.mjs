import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import importPlugin from "eslint-plugin-import";
import globals from "globals";

const ignores = {
  ignores: [
    "node_modules/**",
    "dist/**",
    "build/**",
    ".next/**",
    "out/**",
    "next-env.d.ts",
  ],
};

function createBaseConfig(...configs) {
  return [js.configs.recommended, ...configs, prettier, ignores];
}

export const nextConfig = createBaseConfig(...nextVitals, ...nextTs);

export const serverConfig = createBaseConfig(
  importPlugin.flatConfigs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
  },
);
