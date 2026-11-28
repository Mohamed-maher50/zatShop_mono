"use client";

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { apiClient } from "@/lib";

interface WishlistChange {
  productId: string;
  saved: boolean;
}

export function useWishlist({ enabled = true }: { enabled?: boolean } = {}) {
  const t = useTranslations("favoritesPage");
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const userId = status === "authenticated" ? session.user.id : undefined;
  const queryKey = ["get", "/wishlist", userId] as const;
  const wishlistQuery = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const { data, error } = await apiClient.GET("/wishlist", { signal });
      if (error) throw error;
      if (!data) throw new Error("Wishlist response was empty.");
      return data;
    },
    enabled: Boolean(userId) && enabled,
    placeholderData: undefined,
  });
  const mutationKey = ["wishlist-change", userId] as const;
  const change = useMutation({
    mutationKey,
    mutationFn: async ({ productId, saved }: WishlistChange) => {
      const result = saved
        ? await apiClient.POST("/wishlist", { body: { productId } })
        : await apiClient.DELETE("/wishlist/{productId}", {
            params: { path: { productId } },
          });
      if (result.error || !result.response.ok)
        throw new Error("Wishlist update failed.");
    },
    onError: () => toast.error(t("updateError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey, exact: true }),
  });
  const pending = useMutationState({
    filters: { mutationKey, exact: true, status: "pending" },
    // This key is owned exclusively by the typed mutation above.
    select: (mutation) => mutation.state.variables as WishlistChange,
  });
  const savedIds = new Set(
    (wishlistQuery.data?.data ?? []).map((product) => product._id),
  );
  for (const item of pending) {
    if (item.saved) savedIds.add(item.productId);
    else savedIds.delete(item.productId);
  }
  const products = (wishlistQuery.data?.data ?? []).filter((product) =>
    savedIds.has(product._id),
  );

  function toggleProduct(productId: string) {
    if (
      !userId ||
      !wishlistQuery.isSuccess ||
      queryClient.isMutating({ mutationKey, exact: true })
    )
      return;
    change.mutate({ productId, saved: !savedIds.has(productId) });
  }

  return {
    isAuthenticated: status === "authenticated",
    isLoading:
      status === "loading" || (Boolean(userId) && wishlistQuery.isPending),
    isMutating: pending.length > 0,
    isFavorite: (productId: string) => savedIds.has(productId),
    count: savedIds.size,
    products,
    query: wishlistQuery,
    toggleProduct,
  };
}
