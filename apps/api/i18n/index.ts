import { createInstance } from "i18next";

import ar from "./locales/ar.js";
import en from "./locales/en.js";

export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

const resources = {
  ar: { translation: ar },
  en: { translation: en },
} as const;

export const i18n = createInstance();

await i18n.init({
  fallbackLng: defaultLocale,
  initImmediate: false,
  interpolation: { escapeValue: false },
  lng: defaultLocale,
  resources,
});

export function resolveLocale(acceptLanguage?: string): Locale {
  for (const language of acceptLanguage?.split(",") ?? []) {
    const locale = language.trim().split(";", 1)[0]?.split("-", 1)[0];

    if (locale === "ar" || locale === "en") {
      return locale;
    }
  }

  return defaultLocale;
}
