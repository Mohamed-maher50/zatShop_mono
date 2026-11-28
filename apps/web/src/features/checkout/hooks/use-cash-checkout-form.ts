"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { AddressBookEntry } from "@/features/account";
import { useCart } from "@/features/cart";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

import { useCheckoutAddresses } from "./use-checkout-addresses";

type Order = components["schemas"]["Order"];

export function useCashCheckoutForm() {
  const t = useTranslations("checkoutCash");
  const cart = useCart();
  const { data: session } = useSession();
  const userId = session?.user.id;
  const queryClient = useQueryClient();
  const submitting = useRef(false);
  const [completedOrder, setCompletedOrder] = useState<{
    cartId: string;
    order: Order;
  } | null>(null);
  const order =
    completedOrder && (!cart.cartId || cart.cartId === completedOrder.cartId)
      ? completedOrder.order
      : null;
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { chooseAddress, form, savedAddresses, selectedAddressId } =
    useCheckoutAddresses();
  const createOrder = apiQuery.useMutation("post", "/orders/{cartId}");

  async function submit(values: AddressBookEntry) {
    if (!cart.cartId || cart.isSaving || !cart.ready || submitting.current)
      return;
    submitting.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const result = await createOrder.mutateAsync({
        params: { path: { cartId: cart.cartId } },
        body: { shippingAddress: values },
      });
      if (!result.data) throw new Error("Order response was empty.");
      setCompletedOrder({ cartId: cart.cartId, order: result.data });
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

  function submitOrder() {
    return form.handleSubmit(submit)();
  }

  return {
    cart,
    chooseAddress,
    clearSubmissionError: () => setSubmissionError(""),
    form,
    isSubmitting,
    onSubmit,
    submitOrder,
    order,
    savedAddresses,
    selectedAddressId,
    submissionError,
  };
}
