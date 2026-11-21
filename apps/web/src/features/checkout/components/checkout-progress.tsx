"use client";

import { useTranslations } from "next-intl";

export function CheckoutProgress({ current }: { current: 0 | 1 | 2 }) {
  const t = useTranslations("checkoutCash");
  return (
    <ol
      aria-label={t("progressLabel")}
      className="flex gap-6 border-b py-6 text-xs text-muted-foreground"
    >
      {[t("deliveryStep"), t("reviewStep"), t("completeStep")].map(
        (label, index) => (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            className={index <= current ? "text-foreground" : ""}
          >
            {index + 1}. {label}
          </li>
        ),
      )}
    </ol>
  );
}
