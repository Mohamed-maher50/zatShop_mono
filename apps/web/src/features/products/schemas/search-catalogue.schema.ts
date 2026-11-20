import { z } from "zod";

export const catalogueSearchSchema = z.object({
  q: z.string().trim().max(160),
});

export function createCatalogueFiltersSchema(messages: {
  invalidPrice: string;
  maxBelowMin: string;
}) {
  const priceField = z
    .string()
    .refine(
      (value) =>
        value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0),
      messages.invalidPrice,
    );

  return z
    .object({
      category: z.string(),
      subcategory: z.string(),
      min: priceField,
      max: priceField,
      sort: z.enum(["featured", "price-low", "price-high", "rating", "name"]),
    })
    .refine(({ min, max }) => !min || !max || Number(min) <= Number(max), {
      path: ["max"],
      message: messages.maxBelowMin,
    });
}

export type CatalogueSearchInput = z.infer<typeof catalogueSearchSchema>;
export type CatalogueFiltersInput = z.infer<
  ReturnType<typeof createCatalogueFiltersSchema>
>;
