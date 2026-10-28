"use client";

import { useBrowserState } from "@/lib/use-browser-state";
import { accountSchema, demoOrdersSchema } from "../schemas/account.schema";
import {
  getAddressBook,
  saveBookAddress,
  updateAddressBook,
} from "../shared/address-book";
import type {
  AccountDetails,
  ContactDetails,
  DemoOrder,
  ShippingAddress,
} from "../schemas/account.schema";

const emptyAccount: AccountDetails = { details: null, address: null };
const emptyOrders: DemoOrder[] = [];

export function useAccount() {
  const account = useBrowserState(
    "zat.profile.v1",
    accountSchema,
    emptyAccount,
  );
  const orders = useBrowserState(
    "zat.demo-orders.v1",
    demoOrdersSchema,
    emptyOrders,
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
  function addDemoOrder(order: DemoOrder) {
    return orders.update((current) =>
      [order, ...current.filter((item) => item.id !== order.id)].slice(0, 50),
    );
  }
  return {
    ...account.value,
    addresses,
    address: defaultAddress,
    defaultAddressId: defaultAddress?.id ?? null,
    orders: orders.value,
    ready: account.ready && orders.ready,
    saveDetails,
    saveAddress,
    setDefaultAddress,
    saveCheckoutDetails,
    addDemoOrder,
  };
}
