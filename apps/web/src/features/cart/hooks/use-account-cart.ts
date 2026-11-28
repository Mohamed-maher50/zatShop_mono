"use client";

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import debounce from "debounce";
import type { DebouncedFunction } from "debounce";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { apiClient } from "@/lib";
import type { CartItem, CartProduct } from "../schemas/cart.schema";
import { toCartSnapshot } from "../shared/cart-state";

type CartChange =
  { kind: "set"; product: CartProduct; quantity: number } | { kind: "clear" };
interface CartSubmission {
  changes: CartChange[];
  signal: AbortSignal;
}

function applyChanges(items: CartItem[], changes: CartChange[]) {
  for (const change of changes) {
    if (change.kind === "clear") {
      items = [];
      continue;
    }
    if (change.quantity === 0) {
      items = items.filter((item) => item.id !== change.product.id);
      continue;
    }
    const exists = items.some((item) => item.id === change.product.id);
    items = exists
      ? items.map((item) =>
          item.id === change.product.id
            ? { ...item, quantity: change.quantity }
            : item,
        )
      : [...items, { ...change.product, quantity: change.quantity }];
  }
  return items;
}

export function useAccountCart(userId: string | undefined) {
  const client = useQueryClient();
  const t = useTranslations("cart");
  const queryKey = ["get", "/cart", userId] as const;
  const mutationKey = ["cart-change", userId] as const;
  const query = useQuery({
    queryKey,
    enabled: Boolean(userId),
    placeholderData: undefined,
    queryFn: async ({ signal }) => {
      const { data, error, response } = await apiClient.GET("/cart", {
        signal,
      });
      if (response.status === 404) return toCartSnapshot(null);
      if (error || !response.ok || !data?.data)
        throw new Error("Cart request failed.");
      return toCartSnapshot(data.data);
    },
  });
  const session = useRef<{
    userId: string | undefined;
    controller: AbortController;
    draft: CartChange[];
    delayedSave: DebouncedFunction<() => void>;
  } | null>(null);
  const [draft, setDraft] = useState<{
    userId: string | undefined;
    changes: CartChange[];
  } | null>(null);
  const mutation = useMutation({
    mutationKey,
    scope: { id: `cart:${userId}` },
    mutationFn: async ({ changes, signal }: CartSubmission) => {
      for (const change of changes) {
        signal.throwIfAborted();
        const result =
          change.kind === "clear"
            ? await apiClient.DELETE("/cart", { signal })
            : change.quantity === 0
              ? await apiClient.DELETE("/cart/{productId}", {
                  signal,
                  params: { path: { productId: change.product.id } },
                })
              : await apiClient.POST("/cart", {
                  signal,
                  body: {
                    productId: change.product.id,
                    quantity: change.quantity,
                  },
                });
        if (result.error || !result.response.ok)
          throw new Error("Cart update failed.");
      }
    },
    onError: (_error, { signal }) => {
      if (!signal.aborted) toast.error(t("updateFailed"));
    },
    onSettled: async (_data, _error, { signal }) => {
      if (!signal.aborted)
        await client.invalidateQueries(
          { queryKey, exact: true },
          { throwOnError: true },
        );
    },
  });
  const pending = useMutationState({
    filters: { mutationKey, exact: true, status: "pending" },
    // Only this typed mutation uses this key.
    select: (entry) => entry.state.variables as CartSubmission,
  });
  const { mutateAsync } = mutation;
  const submit = useCallback(async () => {
    const current = session.current;
    if (!current || current.userId !== userId || !current.draft.length)
      return false;
    const changes = current.draft;
    current.draft = [];
    setDraft(null);
    try {
      await mutateAsync({ changes, signal: current.controller.signal });
      return !current.controller.signal.aborted;
    } catch {
      return false;
    }
  }, [mutateAsync, userId]);
  useEffect(() => {
    const current = {
      userId,
      controller: new AbortController(),
      draft: [] as CartChange[],
      delayedSave: debounce(() => {
        void submit();
      }, 350),
    };
    session.current = current;
    return () => {
      current.controller.abort();
      current.delayedSave.clear();
      session.current = null;
    };
  }, [userId, submit]);

  function getItems() {
    const confirmed =
      client.getQueryData<NonNullable<typeof query.data>>(queryKey)?.items ??
      [];
    const submissions = client
      .getMutationCache()
      .findAll({ mutationKey, exact: true, status: "pending" });
    const changes = submissions.flatMap(
      (entry) => (entry.state.variables as CartSubmission).changes,
    );
    const unsent =
      session.current?.userId === userId ? (session.current?.draft ?? []) : [];
    return applyChanges(confirmed, [...changes, ...unsent]);
  }

  function stage(change: CartChange) {
    const current = session.current;
    if (
      !userId ||
      current?.userId !== userId ||
      current.controller.signal.aborted
    )
      return false;
    current.draft =
      change.kind === "clear"
        ? [change]
        : [
            ...current.draft.filter(
              (item) =>
                item.kind === "clear" || item.product.id !== change.product.id,
            ),
            change,
          ];
    setDraft({ userId, changes: current.draft });
    return true;
  }

  const unsent = draft?.userId === userId ? (draft?.changes ?? []) : [];
  return {
    query,
    items: applyChanges(query.data?.items ?? [], [
      ...pending.flatMap((item) => item.changes),
      ...unsent,
    ]),
    isSaving: pending.length > 0 || unsent.length > 0,
    getItems,
    saveItem(product: CartProduct, quantity: number) {
      session.current?.delayedSave.clear();
      return stage({ kind: "set", product, quantity })
        ? submit()
        : Promise.resolve(false);
    },
    setQuantity(product: CartProduct, quantity: number) {
      if (!stage({ kind: "set", product, quantity })) return;
      if (quantity > 0) session.current?.delayedSave();
      else {
        session.current?.delayedSave.clear();
        void submit();
      }
    },
    clear() {
      session.current?.delayedSave.clear();
      return stage({ kind: "clear" }) ? submit() : Promise.resolve(false);
    },
  };
}
