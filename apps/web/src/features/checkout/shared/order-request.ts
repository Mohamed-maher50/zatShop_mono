import type { AddressBookEntry } from "@/features/account";
import type { components } from "@/lib";

type ShippingAddress = components["schemas"]["ShippingAddress"];

export function toOrderAddress(values: AddressBookEntry): ShippingAddress {
  return {
    fullName: values.fullName,
    phone: values.phone,
    address: values.address,
    apartment: values.apartment || undefined,
    city: values.city,
    governorate: values.governorate,
    isDefault: values.isDefault,
  };
}
