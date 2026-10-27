import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import type { DemoOrder } from "../schemas/account.schema";

interface DemoOrderCardProps {
  order: DemoOrder;
  locale: string;
}

export function DemoOrderCard({ order, locale }: DemoOrderCardProps) {
  return (
    <Card className="gap-0 rounded-none p-5 shadow-none sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
        <div>
          <h3 className="text-sm font-medium">{order.id}</h3>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {new Date(order.createdAt).toLocaleDateString(
              locale === "ar" ? "ar-EG" : "en-GB",
            )}{" "}
            · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
          </p>
        </div>
        <Badge variant="secondary" className="rounded-none text-[9px]">
          Demo · not submitted
        </Badge>
      </div>
      <details className="py-4">
        <summary className="cursor-pointer text-xs">View saved items</summary>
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
                  Quantity {item.quantity}
                </p>
              </div>
              <span className="text-xs">
                EGP {(item.price * item.quantity).toLocaleString("en-US")}
              </span>
            </div>
          ))}
        </div>
      </details>
      <div className="flex justify-between border-t pt-4 text-sm font-medium">
        <span>Total incl. demo delivery</span>
        <span>EGP {order.total.toLocaleString("en-US")}</span>
      </div>
    </Card>
  );
}
