import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AccountDetails,
  ShippingAddress,
} from "../schemas/account.schema";
import {
  getAddressBook,
  saveBookAddress,
  updateAddressBook,
} from "./address-book";

const home: ShippingAddress = {
  address: "12 Example Street",
  apartment: "",
  city: "Cairo",
  governorate: "Cairo",
  postalCode: "",
};
const legacy: AccountDetails = { details: null, address: home };
const work: ShippingAddress = {
  ...home,
  address: "24 Office Street",
  city: "Giza",
};

test("existing profiles keep their saved address as the default", () => {
  const book = getAddressBook(legacy);
  assert.equal(book.addresses.length, 1);
  assert.equal(book.defaultAddress?.address, home.address);
  assert.equal(book.defaultAddress?.id, "legacy-default");
});

test("adding another address preserves the previous address and default", () => {
  const result = saveBookAddress(legacy, work, { id: "work", label: "Work" });
  assert.equal(result.addresses?.length, 2);
  assert.equal(result.defaultAddressId, "legacy-default");
  assert.equal(result.address?.address, home.address);
});

test("editing updates only the requested entry", () => {
  const account = saveBookAddress(legacy, work, { id: "work", label: "Work" });
  const result = saveBookAddress(
    account,
    { ...work, apartment: "Floor 2" },
    { id: "work", label: "Office" },
  );
  assert.equal(result.addresses?.length, 2);
  assert.equal(result.addresses?.[0]?.address, home.address);
  assert.equal(result.addresses?.[1]?.apartment, "Floor 2");
  assert.equal(result.addresses?.[1]?.label, "Office");
});

test("choosing a default keeps both addresses and syncs the legacy field", () => {
  const account = saveBookAddress(legacy, work, {
    id: "work",
    label: "Work",
    makeDefault: true,
  });
  assert.equal(account.defaultAddressId, "work");
  assert.equal(account.address?.address, work.address);
  assert.equal(account.addresses?.length, 2);
  const restored = updateAddressBook(
    account,
    getAddressBook(account).addresses,
    "legacy-default",
  );
  assert.equal(restored.address?.address, home.address);
});

test("checkout saves do not duplicate a previous address or discard other entries", () => {
  const account = saveBookAddress(legacy, work, { id: "work", label: "Work" });
  const result = saveBookAddress(account, work, {
    id: "another-id",
    matchExisting: true,
  });
  assert.equal(result.addresses?.length, 2);
  assert.equal(result.addresses?.[1]?.id, "work");
  assert.equal(result.addresses?.[1]?.label, "Work");
});

test("the first new address becomes default and empty books do not resurrect old data", () => {
  const result = saveBookAddress({ details: null, address: null }, home, {
    id: "first",
    label: "Home",
  });
  assert.equal(result.defaultAddressId, "first");
  assert.equal(
    getAddressBook({ ...legacy, addresses: [] }).defaultAddress,
    null,
  );
});

test("saved addresses retain the backend location identifiers and delivery contact", () => {
  const result = saveBookAddress(
    { details: null, address: null },
    {
      address: "12 Example Street",
      apartment: "Floor 2",
      city: "507f1f77bcf86cd799439011",
      governorate: "507f1f77bcf86cd799439010",
      postalCode: "",
    },
    {
      id: "api-address",
      label: "Ahmed Hassan",
      fullName: "Ahmed Hassan",
      isDefault: true,
      phone: "+201012345678",
    },
  );

  assert.equal(result.addresses?.[0]?.fullName, "Ahmed Hassan");
  assert.equal(result.addresses?.[0]?.phone, "+201012345678");
  assert.equal(result.addresses?.[0]?.governorate, "507f1f77bcf86cd799439010");
  assert.equal(result.addresses?.[0]?.city, "507f1f77bcf86cd799439011");
  assert.equal(result.defaultAddressId, "api-address");
});
