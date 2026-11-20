"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { addressBookEntrySchema } from "@/features/account";
import type { AddressBookEntry } from "@/features/account";
import { apiQuery } from "@/lib";

const emptyAddress: AddressBookEntry = {
  fullName: "",
  phone: "",
  address: "",
  apartment: "",
  city: "",
  governorate: "",
  isDefault: false,
};

export function useCheckoutAddresses() {
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const form = useForm<AddressBookEntry>({
    resolver: zodResolver(addressBookEntrySchema),
    defaultValues: emptyAddress,
  });
  const addressQuery = apiQuery.useQuery("get", "/addresses");
  const savedAddresses = addressQuery.data?.data ?? [];

  function chooseAddress(addressId: string) {
    setSelectedAddressId(addressId);
    const address = savedAddresses.find((item) => item._id === addressId);
    form.reset(
      address
        ? {
            fullName: address.fullName,
            phone: address.phone,
            address: address.address,
            apartment: address.apartment ?? "",
            city: address.city,
            governorate: address.governorate,
            isDefault: address.isDefault,
          }
        : emptyAddress,
    );
  }

  return { chooseAddress, form, savedAddresses, selectedAddressId };
}
