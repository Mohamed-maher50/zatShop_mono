import { Input } from "@/components/ui/input";
import { apiQuery } from "@/lib/api.lib";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { useTranslations } from "next-intl";
import type { UseFormRegister } from "react-hook-form";
import type {
  AddressBookEntry,
  ContactDetails,
  ShippingAddress,
} from "../schemas/account.schema";

interface AccountFieldsProps {
  values?: Partial<ContactDetails & ShippingAddress>;
  errors?: Record<string, string[] | undefined>;
  invalidFields?: readonly string[];
  register?: UseFormRegister<AddressBookEntry>;
  governorateValue?: string;
  onGovernorateChange?: (value: string) => void;
}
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
export function AddressFields({
  values,
  errors = {},
  invalidFields,
  register,
  governorateValue,
  onGovernorateChange,
}: AccountFieldsProps) {
  const t = useTranslations("account.fields");
  const governorates = apiQuery.useQuery("get", "/governments");
  const selectedGovernorate = governorates.data?.data?.find(
    (item) => item.name === governorateValue,
  );
  const cities = apiQuery.useQuery(
    "get",
    "/cities",
    { params: { query: { government_id: selectedGovernorate?._id } } },
    { enabled: Boolean(selectedGovernorate) },
  );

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
              {governorates.data?.data?.map((item) => (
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
                {cities.data?.data?.map((item) => (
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
