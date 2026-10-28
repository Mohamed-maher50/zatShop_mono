"use client";

import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAddressBookForm } from "../hooks/use-address-book-form";
import { AddressFields } from "./account-fields";
import { AddressCard } from "./address-card";

export function AddressBook() {
  const t = useTranslations("account.addressBook");
  const {
    account,
    cancel,
    editing,
    form,
    makeDefault,
    message,
    open,
    save,
    setEditor,
    setMakeDefault,
    setMessage,
    startCreating,
    startEditing,
  } = useAddressBookForm();
  const governorate = useWatch({ control: form.control, name: "governorate" });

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
          onClick={startCreating}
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
            onEdit={startEditing}
            onMakeDefault={(id) =>
              setMessage(
                account.setDefaultAddress(id)
                  ? t("defaultSuccess")
                  : t("defaultSessionOnly"),
              )
            }
          />
        ))}
      </div>
      {(open || account.addresses.length === 0) && (
        <div ref={setEditor} className="scroll-mt-28">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(save)}
              noValidate
              className="border-t pt-6"
            >
              <h3 className="mb-5 text-sm font-medium">
                {editing ? t("editAddress") : t("addDeliveryAddress")}
              </h3>
              <FormField
                control={form.control}
                name="label"
                render={({ field }) => (
                  <FormItem className="mb-5">
                    <FormLabel>{t("addressName")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t("addressNamePlaceholder")}
                        maxLength={40}
                        required
                        className="rounded-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AddressFields
                values={editing}
                invalidFields={Object.keys(form.formState.errors)}
                register={form.register}
                governorateValue={governorate}
                onGovernorateChange={(value) => {
                  form.setValue("governorate", value, { shouldValidate: true });
                  form.setValue("city", "", {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
              />
              <label className="mt-5 flex items-center gap-3 text-xs">
                <Checkbox
                  checked={makeDefault || account.addresses.length === 0}
                  disabled={account.addresses.length === 0}
                  onCheckedChange={(checked) =>
                    setMakeDefault(checked === true)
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
                    onClick={cancel}
                  >
                    {t("cancel")}
                  </Button>
                )}
              </div>
            </form>
          </Form>
          <div aria-hidden className="h-[60svh]" />
        </div>
      )}
      {message && (
        <p role="status" className="bg-muted p-4 text-xs leading-6">
          {message}
        </p>
      )}
    </section>
  );
}
