import { Badge } from "@/components/ui/badge";
import { RadioGroupItem } from "@/components/ui/radio-group";
import type { AddressBookEntry } from "@/features/account";
import { cn } from "@/lib/utils";

export function CheckoutAddressChoiceCard({
  address,
  id,
  selected,
  defaultLabel,
}: {
  address: AddressBookEntry;
  id: string;
  selected: boolean;
  defaultLabel: string;
}) {
  return (
    <label
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 border p-4",
        selected && "border-primary bg-muted/40",
      )}
    >
      <RadioGroupItem value={id} className="mt-0.5" />
      <span className="min-w-0 flex-1 text-xs">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {address.fullName}
          {address.isDefault && (
            <Badge variant="secondary" className="rounded-none text-[9px]">
              {defaultLabel}
            </Badge>
          )}
        </span>
        <span className="mt-2 block break-words leading-6 text-muted-foreground">
          {address.address}
          {address.apartment && `, ${address.apartment}`}
          <br />
          {address.phone}
        </span>
      </span>
    </label>
  );
}
