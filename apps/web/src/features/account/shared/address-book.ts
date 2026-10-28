import type {
  AccountDetails,
  SavedAddress,
  ShippingAddress,
} from "../schemas/account.schema";

export function getAddressBook(account: AccountDetails) {
  const addresses =
    account.addresses ??
    (account.address
      ? [{ ...account.address, id: "legacy-default", label: "Home" }]
      : []);
  const defaultAddress =
    addresses.find((item) => item.id === account.defaultAddressId) ??
    addresses[0] ??
    null;
  return { addresses, defaultAddress };
}

export function updateAddressBook(
  account: AccountDetails,
  addresses: SavedAddress[],
  defaultAddressId?: string | null,
): AccountDetails {
  const defaultAddress =
    addresses.find((item) => item.id === defaultAddressId) ??
    addresses[0] ??
    null;
  const updatedAddresses = addresses.map((item) => ({
    ...item,
    isDefault: item.id === defaultAddress?.id,
  }));
  return {
    ...account,
    addresses: updatedAddresses,
    defaultAddressId: defaultAddress?.id ?? null,
    address: defaultAddress
      ? {
          address: defaultAddress.address,
          apartment: defaultAddress.apartment,
          city: defaultAddress.city,
          governorate: defaultAddress.governorate,
          postalCode: defaultAddress.postalCode,
        }
      : null,
  };
}

export function saveBookAddress(
  account: AccountDetails,
  address: ShippingAddress,
  options: {
    id: string;
    label?: string;
    fullName?: string;
    phone?: string;
    isDefault?: boolean;
    makeDefault?: boolean;
    matchExisting?: boolean;
  },
): AccountDetails {
  const { addresses, defaultAddress } = getAddressBook(account);
  const existing = options.matchExisting
    ? addresses.find(
        (item) =>
          item.address === address.address &&
          item.apartment === address.apartment &&
          item.city === address.city &&
          item.governorate === address.governorate &&
          item.postalCode === address.postalCode,
      )
    : addresses.find((item) => item.id === options.id);
  const entry: SavedAddress = {
    ...address,
    id: existing?.id ?? options.id,
    label:
      options.label ?? existing?.label ?? `Address ${addresses.length + 1}`,
    fullName: options.fullName ?? existing?.fullName ?? "",
    phone: options.phone ?? existing?.phone ?? "",
    isDefault: options.isDefault ?? existing?.isDefault ?? false,
  };
  const updated = existing
    ? addresses.map((item) => (item.id === existing.id ? entry : item))
    : [...addresses, entry];
  return updateAddressBook(
    account,
    updated,
    options.makeDefault || entry.isDefault ? entry.id : defaultAddress?.id,
  );
}
