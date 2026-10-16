export const locales = ["en", "ar"] as const;
export type supportedLanguages = (typeof locales)[number];
export const localeLabels: Record<supportedLanguages, string> = {
  en: "En",
  ar: "Ar",
};

export const languages = Object.entries(localeLabels).map(
  ([code, label]): { code: supportedLanguages; label: string } => ({
    code: code as supportedLanguages,
    label,
  }),
);
export const LANGUAGES_FLAGS: Record<supportedLanguages, string> = {
  en: "English",
  ar: "العربية",
};
export const EXTENDED_LANGUAGES = languages.map((l) => ({
  code: l.code,
  label: LANGUAGES_FLAGS[l.code],
}));
export const defaultLocale: supportedLanguages = "ar";
