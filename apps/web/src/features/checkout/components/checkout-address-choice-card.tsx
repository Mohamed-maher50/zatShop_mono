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
        "flex min-h-20 w-full cursor-pointer items-start gap-3 border p-4",
        selected && "border-primary bg-muted/40",
      )}
    >
      <RadioGroupItem value={id} className="mt-0.5" />
      <span className="min-w-0 flex-1 text-sm">
        <span className="flex items-center gap-2">
          <span className="min-w-0 truncate font-medium">
            {address.fullName}
          </span>
          {address.isDefault && (
            <Badge
              variant="secondary"
              className="shrink-0 rounded-none text-[9px]"
            >
              {defaultLabel}
            </Badge>
          )}
        </span>
        <span className="mt-2 block truncate text-xs text-muted-foreground">
          {address.address}
          {address.apartment && `, ${address.apartment}`}
        </span>
      </span>
    </label>
  );
}
