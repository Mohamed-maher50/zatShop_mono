"use client";

import { useTranslations } from "next-intl";
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useAddressBookForm } from "../hooks/use-address-book-form";
import { AddressBookFields } from "./account-fields";
import { AddressCard } from "./address-card";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";

export function AddressBook({
  cities,
  governments,
}: {
  cities: CityOption[];
  governments: GovernmentOption[];
}) {
  const t = useTranslations("account.addressBook");
  const {
    addressQuery,
    addresses,
    cancel,
    editing,
    form,
    getLocationNames,
    loadError,
    loading,
    makeDefault,
    onSubmit,
    open,
    pending,
    remove,
    setEditor,
    startCreating,
    startEditing,
  } = useAddressBookForm(cities, governments);

  return (
    <section className="flex flex-col gap-6 border p-6 sm:p-8">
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
          disabled={pending}
          onClick={startCreating}
        >
          {t("addAddress")}
        </Button>
      </div>
      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t("loading")}
        </p>
      ) : loadError ? (
        <Alert variant="destructive" appearance="light">
          <AlertContent>
            <AlertTitle>{t("loadErrorTitle")}</AlertTitle>
            <AlertDescription>{t("loadError")}</AlertDescription>
          </AlertContent>
          <Button
            type="button"
            variant="outline"
            disabled={addressQuery.isFetching}
            onClick={() => addressQuery.refetch()}
          >
            {t("retry")}
          </Button>
        </Alert>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((item) => {
            const location = getLocationNames(item);
            return (
              <AddressCard
                key={item.id}
                address={item}
                cityName={location.city}
                governorateName={location.governorate}
                pending={pending}
                onDelete={remove}
                onEdit={startEditing}
                onMakeDefault={makeDefault}
              />
            );
          })}
        </div>
      )}
      {!loading && !loadError && (open || addresses.length === 0) && (
        <div ref={setEditor} className="scroll-mt-28">
          <Separator className="mb-6" />
          <Form {...form}>
            <form onSubmit={onSubmit} noValidate>
              <h3 className="mb-5 text-sm font-medium">
                {editing ? t("editAddress") : t("addDeliveryAddress")}
              </h3>
              <AddressBookFields
                cities={cities}
                form={form}
                governments={governments}
              />
              {Object.keys(form.formState.errors).length > 0 && (
                <p role="alert" className="mt-4 text-xs text-destructive">
                  {t("validationError")}
                </p>
              )}
              <div className="mt-6 flex gap-3">
                <Button
                  type="submit"
                  className="rounded-none text-xs"
                  disabled={pending}
                >
                  {pending && <Spinner data-icon="inline-start" />}
                  {pending ? t("saving") : t("saveAddress")}
                </Button>
                {addresses.length > 0 && (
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
    </section>
  );
}
