import { getRequestConfig } from "next-intl/server";

const supportedLocales = ["ar", "en"] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale: (typeof supportedLocales)[number] =
    requestedLocale &&
    supportedLocales.includes(
      requestedLocale as (typeof supportedLocales)[number],
    )
      ? (requestedLocale as (typeof supportedLocales)[number])
      : "en";

  return {
    locale,
    messages: {},
  };
});
