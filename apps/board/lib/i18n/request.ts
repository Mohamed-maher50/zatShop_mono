import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { getSharedMessages } from "@repo/i18n";

import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const sharedMessages = getSharedMessages(locale);

  return {
    locale,
    messages: {
      ...sharedMessages,
      dashboard: (await import(`../../messages/${locale}/dashboard.json`))
        .default,
      common: {
        ...sharedMessages.common,
        ...(await import(`../../messages/${locale}/common.json`)).default,
      },
      products: (await import(`../../messages/${locale}/products.json`))
        .default,
      orders: (await import(`../../messages/${locale}/orders.json`)).default,
      categories: (await import(`../../messages/${locale}/categories.json`))
        .default,
      subcategories: (
        await import(`../../messages/${locale}/subcategories.json`)
      ).default,
      brands: (await import(`../../messages/${locale}/brands.json`)).default,
      users: (await import(`../../messages/${locale}/users.json`)).default,
      coupons: (await import(`../../messages/${locale}/coupons.json`)).default,
    },
  };
});
