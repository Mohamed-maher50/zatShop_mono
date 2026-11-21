"use client";

import { useBrowserState } from "@/lib/use-browser-state";
import { accountSchema } from "../schemas/account.schema";
import {
  getAddressBook,
  saveBookAddress,
  updateAddressBook,
} from "../shared/address-book";
import type {
  AccountDetails,
  ContactDetails,
  ShippingAddress,
} from "../schemas/account.schema";

const emptyAccount: AccountDetails = { details: null, address: null };

export function useAccount() {
  const account = useBrowserState(
    "zat.profile.v1",
    accountSchema,
    emptyAccount,
  );
  function saveDetails(details: ContactDetails) {
    return account.update((current) => ({ ...current, details }));
  }
  const { addresses, defaultAddress } = getAddressBook(account.value);
  function saveAddress(
    address: ShippingAddress,
    options: {
      id?: string;
      label?: string;
      fullName?: string;
      phone?: string;
      isDefault?: boolean;
      makeDefault?: boolean;
    } = {},
  ) {
    const id = options.id ?? crypto.randomUUID();
    return account.update((current) =>
      saveBookAddress(current, address, { ...options, id }),
    );
  }
  function setDefaultAddress(id: string) {
    return account.update((current) =>
      updateAddressBook(current, getAddressBook(current).addresses, id),
    );
  }
  function saveCheckoutDetails(
    details: ContactDetails,
    address: ShippingAddress,
  ) {
    const id = crypto.randomUUID();
    return account.update((current) =>
      saveBookAddress({ ...current, details }, address, {
        id,
        matchExisting: true,
      }),
    );
  }
  return {
    ...account.value,
    addresses,
    address: defaultAddress,
    defaultAddressId: defaultAddress?.id ?? null,
    ready: account.ready,
    saveDetails,
    saveAddress,
    setDefaultAddress,
    saveCheckoutDetails,
  };
}
