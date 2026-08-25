import { useQuery } from "@tanstack/react-query";
import { fetchBrand, fetchBrands } from "./api";



export const useBrandsQuery = (query: string) =>
    useQuery({
        queryKey: ["brands", query],
        queryFn: () => fetchBrands(query),
        select(res) {
            return res.data;
        },
    });
export const useBrandQuery = (id: string) =>
    useQuery({
        queryKey: ["brands", id],
        queryFn: () => fetchBrand(id),
    });
