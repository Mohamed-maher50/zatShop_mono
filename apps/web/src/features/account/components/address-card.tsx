"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { SavedAddress } from "../schemas/account.schema";

interface AddressCardProps {
  address: SavedAddress;
  isDefault: boolean;
  onEdit: (id: string) => void;
  onMakeDefault: (id: string) => void;
}

export function AddressCard({
  address,
  isDefault,
  onEdit,
  onMakeDefault,
}: AddressCardProps) {
  return (
    <div className="flex min-w-0 flex-col border p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="break-words text-sm font-medium">{address.label}</h3>
        {isDefault && (
          <Badge variant="secondary" className="rounded-none text-[9px]">
            Default
          </Badge>
        )}
      </div>
      <p className="my-4 break-words text-xs leading-6 text-muted-foreground">
        {address.address}
        {address.apartment && `, ${address.apartment}`}
        <br />
        {address.city}, {address.governorate}
        {address.postalCode && `, ${address.postalCode}`}
        <br />
        Egypt
      </p>
      <div className="mt-auto flex flex-wrap gap-4">
        <Button
          type="button"
          variant="link"
          className="h-auto px-0 text-xs"
          onClick={() => onEdit(address.id)}
        >
          Edit address
        </Button>
        {!isDefault && (
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-xs"
            onClick={() => onMakeDefault(address.id)}
          >
            Make default
          </Button>
        )}
      </div>
    </div>
  );
}
