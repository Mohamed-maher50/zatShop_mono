import { catalogProducts } from "@/features/products";
import { categoryScenes, catalogCategories } from "@/features/categories";

export const homeProducts = catalogProducts;
export { categoryScenes };
export const homeCategories = catalogCategories.map((category) => ({
  slug: category.slug,
  name: category.name,
  description: category.description,
  image: category.image,
  href: `/search?category=${encodeURIComponent(category.slug)}`,
}));

export const homeCategorySections = [
  {
    id: "decor",
    category: "Decor",
    eyebrow: "The considered home",
    title: "Decor",
    subtitle: "A space that feels like you.",
    description:
      "Sculptural shapes, quiet textures, and finishing touches that bring a room together.",
  },
  {
    id: "antique",
    category: "Antique",
    eyebrow: "A little old-world charm",
    title: "Antique",
    subtitle: "Character worth keeping.",
    description:
      "Discover vintage-inspired details and statement pieces with a sense of history.",
  },
  {
    id: "mugs",
    category: "Mugs",
    eyebrow: "For your daily pause",
    title: "Mugs",
    subtitle: "Your new morning favourite.",
    description:
      "Tactile ceramics for coffee, tea, and the moments in between. Simple comforts, beautifully made.",
  },
];
