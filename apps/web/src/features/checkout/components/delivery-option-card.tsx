import { RadioGroupItem } from "@/components/ui/radio-group";

import type { DeliveryMethod } from "../shared/checkout-totals";

interface DeliveryOptionCardProps {
  value: DeliveryMethod;
  title: string;
  description: string;
  price: string;
}

export function DeliveryOptionCard({
  value,
  title,
  description,
  price,
}: DeliveryOptionCardProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 border p-4">
      <RadioGroupItem value={value} />
      <span className="flex-1 text-xs">
        {title}
        <span className="mt-1 block text-[10px] text-muted-foreground">
          {description}
        </span>
      </span>
      <span className="text-xs">{price}</span>
    </label>
  );
}
