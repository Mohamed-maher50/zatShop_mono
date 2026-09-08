import { defaultLocale, sharedMessages } from "@repo/i18n";
import * as i18next from "i18next";
import * as i18nMiddleware from "i18next-http-middleware";

import apiArabicMessages from "../locales/ar.json" with { type: "json" };
import apiEnglishMessages from "../locales/en.json" with { type: "json" };

export const i18n = i18next.default;

i18n.use(i18nMiddleware.LanguageDetector).init({
  fallbackLng: defaultLocale,
  interpolation: { escapeValue: false },
  resources: {
    ar: { translation: { ...sharedMessages.ar, ...apiArabicMessages } },
    en: { translation: { ...sharedMessages.en, ...apiEnglishMessages } },
  },
});
