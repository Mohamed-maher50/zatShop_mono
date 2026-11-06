import type { Metadata } from "next";
import { CategoriesView } from "@/features/categories";
import { listCategories } from "@/features/categories/server";

export const metadata: Metadata = {
  title: "Explore the collections | zat.",
  description:
    "Browse decor, antique-inspired pieces, mugs, self-care and gifts. Discover every category and subcategory.",
};

export default function CategoriesPage() {
  return <CategoriesView categories={listCategories()} />;
}
