"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";

import {
  accountAddressListSchema,
  addressBookEntrySchema,
} from "@/features/account";
import type { AddressBookEntry } from "@/features/account";
import { useCart } from "@/features/cart";
import { apiClient, apiQuery } from "@/lib";
import type { components } from "@/lib";

import { toOrderAddress } from "../shared/order-request";

type Order = components["schemas"]["Order"];

const emptyAddress: AddressBookEntry = {
  fullName: "",
  phone: "",
  address: "",
  apartment: "",
  city: "",
  governorate: "",
  isDefault: false,
};

export function useCashCheckoutForm() {
  const t = useTranslations("checkoutCash");
  const cart = useCart();
  const { data: session } = useSession();
  const userId = session?.user.id;
  const queryClient = useQueryClient();
  const submitting = useRef(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const form = useForm<AddressBookEntry>({
    resolver: zodResolver(addressBookEntrySchema),
    defaultValues: emptyAddress,
  });
  const savedAddresses = useQuery({
    queryKey: ["get", "/addresses", userId],
    queryFn: async ({ signal }) => {
      const { data, error } = await apiClient.GET("/addresses", { signal });
      if (error) throw error;
      return accountAddressListSchema.parse(data?.data ?? []);
    },
    enabled: Boolean(userId),
    placeholderData: undefined,
  });
  const createOrder = apiQuery.useMutation("post", "/orders/{cartId}");

  function chooseAddress(addressId: string) {
    setSelectedAddressId(addressId);
    const address = savedAddresses.data?.find((item) => item.id === addressId);
    form.reset(
      address
        ? {
            fullName: address.fullName,
            phone: address.phone,
            address: address.address,
            apartment: address.apartment,
            city: address.city,
            governorate: address.governorate,
            isDefault: address.isDefault,
          }
        : emptyAddress,
    );
  }

  async function submit(values: AddressBookEntry) {
    if (!cart.cartId || submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const result = await createOrder.mutateAsync({
        params: { path: { cartId: cart.cartId } },
        body: { shippingAddress: toOrderAddress(values) },
      });
      if (!result.data) throw new Error("Order response was empty.");
      setOrder(result.data);
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ["get", "/cart", userId] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/orders"] }),
      ]);
    } catch {
      setSubmissionError(t("submissionUncertain"));
      await queryClient.invalidateQueries({
        queryKey: ["get", "/cart", userId],
      });
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    void form.handleSubmit(submit)(event);
  }

  return {
    cart,
    chooseAddress,
    clearSubmissionError: () => setSubmissionError(""),
    form,
    isSubmitting,
    onSubmit,
    order,
    savedAddresses,
    selectedAddressId,
    submissionError,
  };
}
