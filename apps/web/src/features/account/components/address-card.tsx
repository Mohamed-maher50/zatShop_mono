"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useTranslations } from "next-intl";

import type { AccountAddress } from "../schemas/account.schema";

interface AddressCardProps {
  address: AccountAddress;
  cityName: string;
  governorateName: string;
  pending: boolean;
  onEdit: (id: string) => void;
  onMakeDefault: (id: string) => void;
  onDelete: (id: string) => void;
}

export function AddressCard({
  address,
  cityName,
  governorateName,
  pending,
  onEdit,
  onMakeDefault,
  onDelete,
}: AddressCardProps) {
  const t = useTranslations("account.addressCard");

  return (
    <div className="flex min-w-0 flex-col border p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="break-words text-sm font-medium">{address.fullName}</h3>
        {address.isDefault && (
          <Badge variant="secondary" className="rounded-none text-[9px]">
            {t("default")}
          </Badge>
        )}
      </div>
      <p className="my-4 break-words text-xs leading-6 text-muted-foreground">
        {address.address}
        {address.apartment && `, ${address.apartment}`}
        <br />
        {cityName}, {governorateName}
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
          disabled={pending}
          onClick={() => onEdit(address.id)}
        >
          {t("edit")}
        </Button>
        {!address.isDefault && (
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-xs"
            disabled={pending}
            onClick={() => onMakeDefault(address.id)}
          >
            {t("makeDefault")}
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="link"
              className="h-auto px-0 text-xs"
              disabled={pending}
            >
              {t("delete")}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("deleteDescription", { name: address.fullName })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(address.id)}>
                {t("confirmDelete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
