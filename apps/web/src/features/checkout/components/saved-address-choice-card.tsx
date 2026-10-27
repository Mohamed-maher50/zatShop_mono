import { Badge } from "@/components/ui/badge";
import { RadioGroupItem } from "@/components/ui/radio-group";
import type { SavedAddress } from "@/features/account";
import { cn } from "@/lib/utils";

interface SavedAddressChoiceCardProps {
  address: SavedAddress;
  isDefault: boolean;
  selected: boolean;
}

export function SavedAddressChoiceCard({
  address,
  isDefault,
  selected,
}: SavedAddressChoiceCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 border p-4",
        selected && "border-primary bg-muted/40",
      )}
    >
      <RadioGroupItem value={address.id} className="mt-0.5" />
      <span className="min-w-0 flex-1 text-xs">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {address.label}
          {isDefault && (
            <Badge variant="secondary" className="rounded-none text-[9px]">
              Default
            </Badge>
          )}
        </span>
        <span className="mt-2 block break-words leading-6 text-muted-foreground">
          {address.address}
          {address.apartment && `, ${address.apartment}`}
          <br />
          {address.city}, {address.governorate}
          {address.postalCode && `, ${address.postalCode}`}, Egypt
        </span>
      </span>
    </label>
  );
}
