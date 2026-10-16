import { useQuery } from "@tanstack/react-query";
import { fetchProduct, fetchProducts } from "./api";

export const useProductsQuery = (query: string) =>
  useQuery({
    queryKey: ["products", query],
    queryFn: () => fetchProducts(query),
    select(data) {
      return data.data;
    },
  });
export const useProductQuery = (id: string) =>
  useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
  });
