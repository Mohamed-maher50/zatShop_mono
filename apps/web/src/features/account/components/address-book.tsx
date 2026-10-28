"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form } from "@/components/ui/form";
import { useAddressBookForm } from "../hooks/use-address-book-form";
import { AddressFields } from "./account-fields";
import { AddressCard } from "./address-card";

export function AddressBook() {
  const t = useTranslations("account.addressBook");
  const addressBook = useAddressBookForm();
  const { account, editing, form } = addressBook;

  return (
    <section className="space-y-6 border p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium tracking-tight">{t("title")}</h2>
          <p className="mt-3 max-w-lg text-xs leading-6 text-muted-foreground">
            {t("description")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-none text-xs"
          onClick={addressBook.startCreating}
        >
          {t("addAddress")}
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {account.addresses.map((item) => (
          <AddressCard
            key={item.id}
            address={item}
            isDefault={item.id === account.defaultAddressId}
            onEdit={addressBook.startEditing}
            onMakeDefault={(id) =>
              addressBook.setMessage(
                account.setDefaultAddress(id)
                  ? t("defaultSuccess")
                  : t("defaultSessionOnly"),
              )
            }
          />
        ))}
      </div>
      {(addressBook.open || account.addresses.length === 0) && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(addressBook.save)}
            noValidate
            className="border-t pt-6"
          >
            <h3 className="mb-5 text-sm font-medium">
              {editing ? t("editAddress") : t("addDeliveryAddress")}
            </h3>
            <label className="mb-5 block text-xs">
              {t("addressName")}
              <Input
                {...form.register("label")}
                placeholder={t("addressNamePlaceholder")}
                maxLength={40}
                required
                aria-invalid={!!form.formState.errors.label}
                aria-describedby={
                  form.formState.errors.label
                    ? "address-label-error"
                    : undefined
                }
                className="mt-2 rounded-none"
              />
              {form.formState.errors.label && (
                <span
                  id="address-label-error"
                  className="mt-2 block text-destructive"
                >
                  {t("invalidAddressName")}
                </span>
              )}
            </label>
            <AddressFields
              values={editing}
              invalidFields={Object.keys(form.formState.errors)}
              register={form.register}
            />
            <label className="mt-5 flex items-center gap-3 text-xs">
              <Checkbox
                checked={
                  addressBook.makeDefault || account.addresses.length === 0
                }
                disabled={account.addresses.length === 0}
                onCheckedChange={(checked) =>
                  addressBook.setMakeDefault(checked === true)
                }
              />
              {t("useAsDefault")}
            </label>
            {Object.keys(form.formState.errors).length > 0 && (
              <p role="alert" className="mt-4 text-xs text-destructive">
                {t("validationError")}
              </p>
            )}
            <div className="mt-6 flex gap-3">
              <Button type="submit" className="rounded-none text-xs">
                {t("saveAddress")}
              </Button>
              {account.addresses.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none text-xs"
                  onClick={addressBook.cancel}
                >
                  {t("cancel")}
                </Button>
              )}
            </div>
          </form>
        </Form>
      )}
      {addressBook.message && (
        <p role="status" className="bg-muted p-4 text-xs leading-6">
          {addressBook.message}
        </p>
      )}
    </section>
  );
}
