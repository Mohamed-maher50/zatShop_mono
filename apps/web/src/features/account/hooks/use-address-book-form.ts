"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { apiQuery } from "@/lib";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";

import {
  accountAddressListSchema,
  addressBookEntrySchema,
} from "../schemas/account.schema";
import type {
  AccountAddress,
  AddressBookEntry,
} from "../schemas/account.schema";

const addressQueryKey = ["get", "/addresses"] as const;

function getAddressBookEntry(address?: AccountAddress): AddressBookEntry {
  return {
    fullName: address?.fullName ?? "",
    address: address?.address ?? "",
    apartment: address?.apartment ?? "",
    city: address?.city ?? "",
    governorate: address?.governorate ?? "",
    isDefault: address?.isDefault ?? false,
    phone: address?.phone ?? "",
  };
}

export function useAddressBookForm(
  cities: CityOption[],
  governments: GovernmentOption[],
) {
  const t = useTranslations("account.addressBook");
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editor, setEditor] = useState<HTMLDivElement | null>(null);
  const addressQuery = apiQuery.useQuery("get", "/addresses");
  const cityNames = useMemo(
    () => new Map(cities.map((city) => [city._id, city.name])),
    [cities],
  );
  const governmentNames = useMemo(
    () =>
      new Map(
        governments.map((government) => [government._id, government.name]),
      ),
    [governments],
  );
  const createAddress = apiQuery.useMutation("post", "/addresses");
  const updateAddress = apiQuery.useMutation("put", "/addresses/{addressId}");
  const deleteAddress = apiQuery.useMutation(
    "delete",
    "/addresses/{addressId}",
  );
  const parsedAddresses = accountAddressListSchema.safeParse(
    addressQuery.data?.data ?? [],
  );
  const addresses = parsedAddresses.success ? parsedAddresses.data : [];
  const editing = addresses.find((item) => item.id === editingId);
  const form = useForm<AddressBookEntry>({
    resolver: zodResolver(addressBookEntrySchema),
    defaultValues: getAddressBookEntry(),
  });

  useEffect(() => {
    if (!open || !editor) return;

    editor.scrollIntoView({ behavior: "smooth", block: "start" });
    editor.querySelector<HTMLInputElement>("input")?.focus({
      preventScroll: true,
    });
  }, [editor, open]);

  async function refreshAddresses() {
    await queryClient.invalidateQueries({ queryKey: addressQueryKey });
  }

  async function persist(values: AddressBookEntry) {
    const body = {
      address: values.address,
      apartment: values.apartment || undefined,
      city: values.city,
      fullName: values.fullName,
      governorate: values.governorate,
      isDefault: values.isDefault,
      phone: values.phone,
    };

    if (editingId) {
      await updateAddress.mutateAsync({
        body,
        params: { path: { addressId: editingId } },
      });
    } else {
      await createAddress.mutateAsync({ body });
    }
    await refreshAddresses();
    form.reset(getAddressBookEntry());
    setEditingId(null);
    setOpen(false);
  }

  async function save(values: AddressBookEntry) {
    const submission = persist(values);
    toast.promise(submission, {
      loading: t("saving"),
      success: editingId ? t("updateSuccess") : t("saveSuccess"),
      error: t("saveError"),
    });
    await submission.catch(() => undefined);
  }

  async function makeDefault(addressId: string) {
    const submission = updateAddress
      .mutateAsync({
        body: { isDefault: true },
        params: { path: { addressId } },
      })
      .then(refreshAddresses);
    toast.promise(submission, {
      loading: t("updatingDefault"),
      success: t("defaultSuccess"),
      error: t("defaultError"),
    });
    await submission.catch(() => undefined);
  }

  async function remove(addressId: string) {
    const submission = deleteAddress
      .mutateAsync({ params: { path: { addressId } } })
      .then(refreshAddresses);
    toast.promise(submission, {
      loading: t("deleting"),
      success: t("deleteSuccess"),
      error: t("deleteError"),
    });
    await submission.catch(() => undefined);
  }

  function startCreating() {
    setEditingId(null);
    form.reset(getAddressBookEntry());
    setOpen(true);
  }

  function startEditing(id: string) {
    const address = addresses.find((item) => item.id === id);
    if (!address) return;
    setEditingId(id);
    form.reset(getAddressBookEntry(address));
    setOpen(true);
  }

  function cancel() {
    setOpen(false);
    setEditingId(null);
    form.reset(getAddressBookEntry());
  }

  function getLocationNames(address: AccountAddress) {
    return {
      city: cityNames.get(address.city) ?? address.city,
      governorate:
        governmentNames.get(address.governorate) ?? address.governorate,
    };
  }

  return {
    addressQuery,
    addresses,
    cancel,
    editing,
    form,
    getLocationNames,
    loadError:
      addressQuery.isError ||
      (addressQuery.isSuccess && !parsedAddresses.success),
    loading: addressQuery.isPending,
    makeDefault,
    onSubmit: form.handleSubmit(save),
    open,
    pending:
      createAddress.isPending ||
      updateAddress.isPending ||
      deleteAddress.isPending,
    remove,
    setEditor,
    startCreating,
    startEditing,
  };
}
