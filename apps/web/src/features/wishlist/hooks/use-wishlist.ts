"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { apiClient, apiQuery } from "@/lib";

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
  const addToWishlist = apiQuery.useMutation("post", "/wishlist", {
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    onError: () => toast.error(t("updateError")),
  });
  const removeFromWishlist = apiQuery.useMutation(
    "delete",
    "/wishlist/{productId}",
    {
      onSuccess: () => queryClient.invalidateQueries({ queryKey }),
      onError: () => toast.error(t("updateError")),
    },
  );
  const products = wishlistQuery.data?.data ?? [];

  function toggleProduct(productId: string) {
    if (!userId || addToWishlist.isPending || removeFromWishlist.isPending)
      return;
    if (products.some((product) => product._id === productId)) {
      removeFromWishlist.mutate({ params: { path: { productId } } });
    } else {
      addToWishlist.mutate({ body: { productId } });
    }
  }

  return {
    isAuthenticated: status === "authenticated",
    isLoading:
      status === "loading" || (Boolean(userId) && wishlistQuery.isPending),
    isMutating: addToWishlist.isPending || removeFromWishlist.isPending,
    products,
    query: wishlistQuery,
    toggleProduct,
  };
}
