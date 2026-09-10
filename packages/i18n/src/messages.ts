import ar from "./locales/ar.json" with { type: "json" };
import en from "./locales/en.json" with { type: "json" };

export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export const sharedMessages = { ar, en } as const;

export type SharedMessages = (typeof sharedMessages)[Locale];

export const isLocale = (value: string | undefined): value is Locale =>
  value !== undefined && locales.includes(value as Locale);

export const resolveLocale = (value?: string): Locale => {
  const locale = value?.split("-", 1)[0];

  return isLocale(locale) ? locale : defaultLocale;
};

export const getSharedMessages = (locale?: string): SharedMessages =>
  sharedMessages[resolveLocale(locale)];
