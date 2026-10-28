"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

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
  const t = useTranslations("account.addressCard");

  return (
    <div className="flex min-w-0 flex-col border p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="break-words text-sm font-medium">
          {address.fullName || address.label}
        </h3>
        {isDefault && (
          <Badge variant="secondary" className="rounded-none text-[9px]">
            {t("default")}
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
        {t("country")}
        {address.phone && (
          <>
            <br />
            {address.phone}
          </>
        )}
      </p>
      <div className="mt-auto flex flex-wrap gap-4">
        <Button
          type="button"
          variant="link"
          className="h-auto px-0 text-xs"
          onClick={() => onEdit(address.id)}
        >
          {t("edit")}
        </Button>
        {!isDefault && (
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-xs"
            onClick={() => onMakeDefault(address.id)}
          >
            {t("makeDefault")}
          </Button>
        )}
      </div>
    </div>
  );
}
