import { Input } from "@/components/ui/input";
import type {
  ContactDetails,
  ShippingAddress,
} from "../schemas/account.schema";

interface AccountFieldsProps {
  values?: Partial<ContactDetails & ShippingAddress>;
  errors?: Record<string, string[] | undefined>;
}
const contactFields = [
  {
    name: "firstName",
    label: "First name",
    autoComplete: "given-name",
    type: "text",
    required: true,
    maxLength: 60,
  },
  {
    name: "lastName",
    label: "Last name",
    autoComplete: "family-name",
    type: "text",
    required: true,
    maxLength: 60,
  },
  {
    name: "email",
    label: "Email address",
    autoComplete: "email",
    type: "email",
    required: true,
    maxLength: 160,
  },
  {
    name: "phone",
    label: "Phone number",
    autoComplete: "tel",
    type: "tel",
    required: true,
    maxLength: 20,
  },
] as const;
const addressFields = [
  {
    name: "address",
    label: "Street address & building",
    autoComplete: "address-line1",
    required: true,
    maxLength: 180,
  },
  {
    name: "apartment",
    label: "Apartment / floor (optional)",
    autoComplete: "address-line2",
    required: false,
    maxLength: 80,
  },
  {
    name: "city",
    label: "City",
    autoComplete: "address-level2",
    required: true,
    maxLength: 80,
  },
  {
    name: "governorate",
    label: "Governorate",
    autoComplete: "address-level1",
    required: true,
    maxLength: 80,
  },
  {
    name: "postalCode",
    label: "Postal code (optional)",
    autoComplete: "postal-code",
    required: false,
    maxLength: 12,
  },
] as const;

export function ContactFields({ values, errors = {} }: AccountFieldsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {contactFields.map((field) => (
        <label key={field.name} className="grid gap-2 text-xs">
          {field.label}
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
              {errors[field.name]?.join(" ")}
            </span>
          )}
        </label>
      ))}
    </div>
  );
}
export function AddressFields({ values, errors = {} }: AccountFieldsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {addressFields.map((field) => (
        <label key={field.name} className="grid gap-2 text-xs">
          {field.label}
          <Input
            name={field.name}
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
              {errors[field.name]?.join(" ")}
            </span>
          )}
        </label>
      ))}
      <label className="grid gap-2 text-xs">
        Country
        <Input
          value="Egypt"
          autoComplete="country-name"
          readOnly
          className="h-11 rounded-none border-border bg-muted shadow-none"
        />
      </label>
    </div>
  );
}
