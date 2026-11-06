import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import type { DemoOrder } from "../schemas/account.schema";

interface DemoOrderCardProps {
  order: DemoOrder;
}

export function DemoOrderCard({ order }: DemoOrderCardProps) {
  const locale = useLocale();
  const t = useTranslations("account.orders");
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";

  return (
    <Card className="gap-0 rounded-none p-5 shadow-none sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
        <div>
          <h3 className="text-sm font-medium">{order.id}</h3>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {new Date(order.createdAt).toLocaleDateString(
              locale === "ar" ? "ar-EG" : "en-GB",
            )}{" "}
            · {t("itemCount", { count: itemCount })}
          </p>
        </div>
        <Badge variant="secondary" className="rounded-none text-[9px]">
          {t("demoBadge")}
        </Badge>
      </div>
      <details className="py-4">
        <summary className="cursor-pointer text-xs">{t("viewItems")}</summary>
        <div className="mt-4 space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="relative size-12 shrink-0 bg-muted">
                <Image
                  src={item.imageSrc}
                  alt={item.name}
                  fill
                  sizes="48px"
                  className="object-contain p-1"
                />
              </div>
              <div className="flex-1">
                <p className="text-xs">{item.name}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {t("quantity", { count: item.quantity })}
                </p>
              </div>
              <span className="text-xs">
                {t("price", {
                  value: (item.price * item.quantity).toLocaleString(
                    numberLocale,
                  ),
                })}
              </span>
            </div>
          ))}
        </div>
      </details>
      <div className="flex justify-between border-t pt-4 text-sm font-medium">
        <span>{t("total")}</span>
        <span>
          {t("price", { value: order.total.toLocaleString(numberLocale) })}
        </span>
      </div>
    </Card>
  );
}
