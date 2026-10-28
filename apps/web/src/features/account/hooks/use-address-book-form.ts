"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { addressBookEntrySchema } from "../schemas/account.schema";
import type { AddressBookEntry, SavedAddress } from "../schemas/account.schema";
import { useAccount } from "./use-account";

function getAddressBookEntry(address?: SavedAddress): AddressBookEntry {
  return {
    label: address?.label ?? "",
    address: address?.address ?? "",
    apartment: address?.apartment ?? "",
    city: address?.city ?? "",
    governorate: address?.governorate ?? "",
    postalCode: address?.postalCode ?? "",
  };
}

export function useAddressBookForm() {
  const t = useTranslations("account.addressBook");
  const account = useAccount();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [makeDefault, setMakeDefault] = useState(false);
  const [message, setMessage] = useState("");
  const [editor, setEditor] = useState<HTMLFormElement | null>(null);
  const form = useForm<AddressBookEntry>({
    resolver: zodResolver(addressBookEntrySchema),
    defaultValues: getAddressBookEntry(),
  });

  const editing = account.addresses.find((item) => item.id === editingId);

  useEffect(() => {
    if (!open || !editor) return;

    editor.scrollIntoView({ behavior: "smooth", block: "start" });
    editor.querySelector<HTMLInputElement>("input")?.focus({
      preventScroll: true,
    });
  }, [editor, open]);

  function save(values: AddressBookEntry) {
    const persisted = account.saveAddress(
      {
        address: values.address,
        apartment: values.apartment,
        city: values.city,
        governorate: values.governorate,
        postalCode: values.postalCode,
      },
      { id: editingId ?? undefined, label: values.label, makeDefault },
    );
    form.reset(getAddressBookEntry());
    setEditingId(null);
    setOpen(false);
    setMessage(persisted ? t("saveSuccess") : t("saveSessionOnly"));
  }

  function startCreating() {
    setEditingId(null);
    setMakeDefault(false);
    form.reset(getAddressBookEntry());
    setOpen(true);
  }

  function startEditing(id: string) {
    const address = account.addresses.find((item) => item.id === id);
    if (!address) return;
    setEditingId(id);
    setMakeDefault(id === account.defaultAddressId);
    form.reset(getAddressBookEntry(address));
    setOpen(true);
  }

  function cancel() {
    setOpen(false);
    setEditingId(null);
    form.reset(getAddressBookEntry());
  }

  return {
    account,
    cancel,
    editing,
    form,
    makeDefault,
    message,
    open,
    save,
    setMakeDefault,
    setMessage,
    setEditor,
    startCreating,
    startEditing,
  };
}
