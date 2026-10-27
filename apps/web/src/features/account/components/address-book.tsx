"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAccount } from "../hooks/use-account";
import { addressBookEntrySchema } from "../schemas/account.schema";
import { AddressFields } from "./account-fields";
import { AddressCard } from "./address-card";

export function AddressBook() {
  const account = useAccount();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [makeDefault, setMakeDefault] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>(
    {},
  );
  const [message, setMessage] = useState("");
  const editing = account.addresses.find((item) => item.id === editingId);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = addressBookEntrySchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    const { label, ...address } = result.data;
    const persisted = account.saveAddress(address, {
      id: editingId ?? undefined,
      label,
      makeDefault,
    });
    setErrors({});
    setEditingId(null);
    setOpen(false);
    setMessage(
      persisted
        ? "Address saved on this browser. You can now choose it at checkout."
        : "Address saved for this session. Browser storage is unavailable.",
    );
  }

  return (
    <section className="space-y-6 border p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium tracking-tight">
            Your address book.
          </h2>
          <p className="mt-3 max-w-lg text-xs leading-6 text-muted-foreground">
            Keep home, work, and other delivery addresses here. Choose any saved
            address at checkout. Stored only on this browser.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-none text-xs"
          onClick={() => {
            setEditingId(null);
            setOpen(true);
            setErrors({});
            setMakeDefault(false);
          }}
        >
          Add new address
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {account.addresses.map((item) => (
          <AddressCard
            key={item.id}
            address={item}
            isDefault={item.id === account.defaultAddressId}
            onEdit={(id) => {
              setEditingId(id);
              setOpen(true);
              setErrors({});
              setMakeDefault(id === account.defaultAddressId);
            }}
            onMakeDefault={(id) =>
              setMessage(
                account.setDefaultAddress(id)
                  ? "Default delivery address updated."
                  : "Default updated for this session. Browser storage is unavailable.",
              )
            }
          />
        ))}
      </div>
      {(open || account.addresses.length === 0) && (
        <form
          key={editingId ?? "new"}
          onSubmit={save}
          noValidate
          className="border-t pt-6"
        >
          <h3 className="mb-5 text-sm font-medium">
            {editing ? "Edit saved address" : "Add a delivery address"}
          </h3>
          <label className="mb-5 block text-xs">
            Address name
            <Input
              name="label"
              defaultValue={editing?.label ?? ""}
              placeholder="e.g. Home or Work"
              maxLength={40}
              required
              aria-invalid={!!errors.label}
              aria-describedby={
                errors.label ? "address-label-error" : undefined
              }
              className="mt-2 rounded-none"
            />
            {errors.label && (
              <span
                id="address-label-error"
                className="mt-2 block text-destructive"
              >
                {errors.label[0]}
              </span>
            )}
          </label>
          <AddressFields values={editing} errors={errors} />
          <label className="mt-5 flex items-center gap-3 text-xs">
            <Checkbox
              checked={makeDefault || account.addresses.length === 0}
              disabled={account.addresses.length === 0}
              onCheckedChange={(checked) => setMakeDefault(checked === true)}
            />
            Use as my default delivery address
          </label>
          {Object.keys(errors).length > 0 && (
            <p role="alert" className="mt-4 text-xs text-destructive">
              Please check the highlighted address fields.
            </p>
          )}
          <div className="mt-6 flex gap-3">
            <Button type="submit" className="rounded-none text-xs">
              Save address
            </Button>
            {account.addresses.length > 0 && (
              <Button
                type="button"
                variant="outline"
                className="rounded-none text-xs"
                onClick={() => {
                  setOpen(false);
                  setEditingId(null);
                  setErrors({});
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
      {message && (
        <p role="status" className="bg-muted p-4 text-xs leading-6">
          {message}
        </p>
      )}
    </section>
  );
}
