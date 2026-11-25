"use client";

import { Input } from "@/components/ui/input";
import { groupCitiesByGovernment } from "@/features/cities";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useWatch } from "react-hook-form";
import type { UseFormRegister, UseFormReturn } from "react-hook-form";
import type {
  AddressBookEntry,
  ContactDetails,
  ProfileInput,
  ShippingAddress,
} from "../schemas/account.schema";
import { getSelectedLocationName } from "../shared/location-label";

interface AccountFieldsProps {
  cities?: CityOption[];
  governments?: GovernmentOption[];
  values?: Partial<ContactDetails & ShippingAddress>;
  errors?: Record<string, string[] | undefined>;
  invalidFields?: readonly string[];
  register?: UseFormRegister<LegacyAddressForm>;
  governorateValue?: string;
  onGovernorateChange?: (value: string) => void;
}

type LegacyAddressForm = Pick<
  ShippingAddress,
  "address" | "apartment" | "city" | "governorate" | "postalCode"
>;
const contactFields = [
  {
    name: "firstName",
    label: "firstName",
    autoComplete: "given-name",
    type: "text",
    required: true,
    maxLength: 60,
  },
  {
    name: "lastName",
    label: "lastName",
    autoComplete: "family-name",
    type: "text",
    required: true,
    maxLength: 60,
  },
  {
    name: "email",
    label: "emailAddress",
    autoComplete: "email",
    type: "email",
    required: true,
    maxLength: 160,
  },
  {
    name: "phone",
    label: "phoneNumber",
    autoComplete: "tel",
    type: "tel",
    required: true,
    maxLength: 20,
  },
] as const;
const addressFields = [
  {
    name: "address",
    label: "streetAddress",
    autoComplete: "address-line1",
    required: true,
    maxLength: 180,
  },
  {
    name: "apartment",
    label: "apartment",
    autoComplete: "address-line2",
    required: false,
    maxLength: 80,
  },
  {
    name: "city",
    label: "city",
    autoComplete: "address-level2",
    required: true,
    maxLength: 80,
  },
  {
    name: "governorate",
    label: "governorate",
    autoComplete: "address-level1",
    required: true,
    maxLength: 80,
  },
  {
    name: "postalCode",
    label: "postalCode",
    autoComplete: "postal-code",
    required: false,
    maxLength: 12,
  },
] as const;

export function ContactFields({ values, errors = {} }: AccountFieldsProps) {
  const t = useTranslations("account.fields");

  return (
    <FieldGroup className="grid gap-5 sm:grid-cols-2">
      {contactFields.map((field) => (
        <Field key={field.name} className="text-xs">
          <FieldLabel htmlFor={`contact-${field.name}`}>
            {t(field.label)}
          </FieldLabel>
          <Input
            id={`contact-${field.name}`}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            required={field.required}
            maxLength={field.maxLength}
            defaultValue={values?.[field.name] ?? ""}
            aria-invalid={!!errors[field.name]}
            aria-describedby={
              errors[field.name] ? `error-${field.name}` : undefined
            }
            className="h-11 rounded-none border-border shadow-none"
          />
          {errors[field.name] && (
            <FieldError>
              {t("invalidField", { field: t(field.label) })}
            </FieldError>
          )}
        </Field>
      ))}
    </FieldGroup>
  );
}

interface ProfileFieldsProps {
  form: UseFormReturn<ProfileInput>;
}

export function ProfileFields({ form }: ProfileFieldsProps) {
  const t = useTranslations("account.fields");

  return (
    <FieldGroup className="grid gap-5 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            className="text-xs sm:col-span-2"
            data-invalid={fieldState.invalid}
          >
            <FormItem>
              <FormLabel>{t("fullName")}</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="name" maxLength={200} />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <Field className="text-xs" data-invalid={fieldState.invalid}>
            <FormItem>
              <FormLabel>{t("emailAddress")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="email"
                  maxLength={160}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field className="text-xs" data-invalid={fieldState.invalid}>
            <FormItem>
              <FormLabel>{t("phoneNumber")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
export function AddressFields({
  cities = [],
  governments = [],
  values,
  errors = {},
  invalidFields,
  register,
  governorateValue,
  onGovernorateChange,
}: AccountFieldsProps) {
  const t = useTranslations("account.fields");
  const citiesByGovernment = useMemo(
    () => groupCitiesByGovernment(cities),
    [cities],
  );
  const selectedGovernorate = governments.find(
    (item) => item.name === governorateValue,
  );
  const selectedCities = selectedGovernorate
    ? (citiesByGovernment.get(selectedGovernorate._id) ?? [])
    : [];

  return (
    <FieldGroup className="grid gap-5 sm:grid-cols-2">
      {addressFields.map((field) => (
        <Field
          key={field.name}
          className="text-xs"
          data-invalid={
            !!errors[field.name] || invalidFields?.includes(field.name)
          }
        >
          <FieldLabel htmlFor={`address-${field.name}`}>
            {t(field.label)}
          </FieldLabel>
          {field.name === "governorate" && onGovernorateChange ? (
            <select
              id={`address-${field.name}`}
              value={governorateValue}
              onChange={(event) => onGovernorateChange(event.target.value)}
              className="h-11 w-full rounded-none border border-border bg-background px-3 shadow-none"
            >
              <option value="">
                {selectedGovernorate
                  ? t(field.label)
                  : t("selectGovernorateFirst")}
              </option>
              {governments.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          ) : field.name === "city" && onGovernorateChange ? (
            <>
              <select
                id={`address-${field.name}`}
                {...register?.(field.name)}
                disabled={!selectedGovernorate}
                aria-describedby={
                  selectedGovernorate ? undefined : "city-selection-hint"
                }
                className="h-11 w-full rounded-none border border-border bg-background px-3 shadow-none disabled:cursor-not-allowed disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-70"
              >
                <option value="">{t(field.label)}</option>
                {selectedCities.map((item) => (
                  <option key={item._id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
              {!selectedGovernorate && (
                <p
                  id="city-selection-hint"
                  className="text-xs text-muted-foreground"
                >
                  {t("selectGovernorateFirst")}
                </p>
              )}
            </>
          ) : (
            <Input
              id={`address-${field.name}`}
              name={field.name}
              {...register?.(field.name)}
              autoComplete={field.autoComplete}
              required={field.required}
              maxLength={field.maxLength}
              defaultValue={values?.[field.name] ?? ""}
              aria-invalid={
                !!errors[field.name] || invalidFields?.includes(field.name)
              }
              aria-describedby={
                errors[field.name] || invalidFields?.includes(field.name)
                  ? `error-${field.name}`
                  : undefined
              }
              className="h-11 rounded-none border-border shadow-none"
            />
          )}
          {(errors[field.name] || invalidFields?.includes(field.name)) && (
            <FieldError>
              {t("invalidField", { field: t(field.label) })}
            </FieldError>
          )}
        </Field>
      ))}
      <Field className="text-xs">
        <FieldLabel htmlFor="address-country">{t("country")}</FieldLabel>
        <Input
          id="address-country"
          value={t("countryName")}
          autoComplete="country-name"
          readOnly
          className="h-11 rounded-none border-border bg-muted shadow-none"
        />
      </Field>
    </FieldGroup>
  );
}

interface AddressBookFieldsProps {
  cities: CityOption[];
  form: UseFormReturn<AddressBookEntry>;
  governments: GovernmentOption[];
  showDefault?: boolean;
}

export function AddressBookFields({
  cities,
  form,
  governments,
  showDefault = true,
}: AddressBookFieldsProps) {
  const t = useTranslations("account.fields");
  const tBook = useTranslations("account.addressBook");
  const governorateId = useWatch({
    control: form.control,
    name: "governorate",
  });
  const citiesByGovernment = useMemo(
    () => groupCitiesByGovernment(cities),
    [cities],
  );
  const selectedCities = citiesByGovernment.get(governorateId) ?? [];

  return (
    <FieldGroup className="grid gap-5 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <Field className="text-xs">
            <FormItem>
              <FormLabel>{t("fullName")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="name"
                  maxLength={200}
                  className="h-11 rounded-none border-border shadow-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="phone"
        render={({ field }) => (
          <Field className="text-xs">
            <FormItem>
              <FormLabel>{t("phoneNumber")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                  className="h-11 rounded-none border-border shadow-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="address"
        render={({ field }) => (
          <Field className="text-xs sm:col-span-2">
            <FormItem>
              <FormLabel>{t("streetAddress")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="address-line1"
                  maxLength={300}
                  className="h-11 rounded-none border-border shadow-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="apartment"
        render={({ field }) => (
          <Field className="text-xs">
            <FormItem>
              <FormLabel>{t("apartment")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  autoComplete="address-line2"
                  maxLength={100}
                  className="h-11 rounded-none border-border shadow-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="governorate"
        render={({ field }) => (
          <Field className="text-xs">
            <FormItem>
              <FormLabel>{t("governorate")}</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  form.setValue("city", "", { shouldDirty: true });
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-11 min-h-11 w-full rounded-none border-border bg-background px-3 py-1 text-base shadow-none md:text-sm">
                    <SelectValue placeholder={t("governorate")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectGroup>
                    {governments.map((item) => (
                      <SelectItem key={item._id} value={item._id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      <FormField
        control={form.control}
        name="city"
        render={({ field }) => (
          <Field className="text-xs" data-disabled={!governorateId}>
            <FormItem>
              <FormLabel>{t("city")}</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!governorateId}
              >
                <FormControl>
                  <SelectTrigger className="h-11 min-h-11 w-full rounded-none border-border bg-background px-3 py-1 text-base shadow-none md:text-sm data-[disabled]:border-dashed data-[disabled]:bg-muted data-[disabled]:opacity-100">
                    <SelectValue
                      placeholder={
                        governorateId ? t("city") : t("selectGovernorateFirst")
                      }
                    >
                      {getSelectedLocationName(field.value, selectedCities)}
                    </SelectValue>
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectGroup>
                    {selectedCities.map((item) => (
                      <SelectItem key={item._id} value={item._id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {!governorateId && (
                <p className="text-xs text-muted-foreground">
                  {t("selectGovernorateFirst")}
                </p>
              )}
              <FormMessage />
            </FormItem>
          </Field>
        )}
      />
      {showDefault && (
        <FormField
          control={form.control}
          name="isDefault"
          render={({ field }) => (
            <Field className="text-xs sm:col-span-2" orientation="horizontal">
              <FormItem className="flex items-center gap-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="font-normal">
                  {tBook("useAsDefault")}
                </FormLabel>
              </FormItem>
            </Field>
          )}
        />
      )}
    </FieldGroup>
  );
}
