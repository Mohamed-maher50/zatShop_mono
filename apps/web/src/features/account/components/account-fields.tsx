import { Input } from "@/components/ui/input";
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
    <div className="grid gap-5 sm:grid-cols-2">
      {contactFields.map((field) => (
        <label key={field.name} className="grid gap-2 text-xs">
          {t(field.label)}
          <Input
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
            <span
              id={`error-${field.name}`}
              className="text-[11px] text-destructive"
            >
              {t("invalidField", { field: t(field.label) })}
            </span>
          )}
        </label>
      ))}
    </div>
  );
}
export function AddressFields({
  values,
  errors = {},
  invalidFields,
  register,
}: AccountFieldsProps) {
  const t = useTranslations("account.fields");

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {addressFields.map((field) => (
        <label key={field.name} className="grid gap-2 text-xs">
          {t(field.label)}
          <Input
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
          {(errors[field.name] || invalidFields?.includes(field.name)) && (
            <span
              id={`error-${field.name}`}
              className="text-[11px] text-destructive"
            >
              {t("invalidField", { field: t(field.label) })}
            </span>
          )}
        </label>
      ))}
      <label className="grid gap-2 text-xs">
        {t("country")}
        <Input
          value={t("countryName")}
          autoComplete="country-name"
          readOnly
          className="h-11 rounded-none border-border bg-muted shadow-none"
        />
      </label>
    </div>
  );
}
