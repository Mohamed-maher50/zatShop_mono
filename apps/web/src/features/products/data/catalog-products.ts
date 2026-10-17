function getProductSubcategory(id: string, variant: number) {
  switch (id) {
    case "sculpture-vase":
      return variant === 4
        ? { slug: "vase-sets", name: "Vase sets" }
        : { slug: "sculptural-vases", name: "Sculptural vases" };
    case "artisan-vase":
      return variant === 4
        ? { slug: "vase-sets", name: "Vase sets" }
        : { slug: "artisan-vases", name: "Artisan vases" };
    case "everyday-mug":
      return variant === 0
        ? { slug: "espresso-cups", name: "Espresso cups" }
        : variant === 4
          ? { slug: "mug-sets", name: "Mug sets" }
          : { slug: "everyday-mugs", name: "Everyday mugs" };
    case "antique-mantel-clock":
      return variant < 3
        ? { slug: "mantel-clocks", name: "Mantel clocks" }
        : { slug: "statement-clocks", name: "Statement clocks" };
    case "ritual-set":
      return variant < 2
        ? { slug: "discovery-sets", name: "Discovery sets" }
        : { slug: "ritual-sets", name: "Ritual sets" };
    default:
      return variant < 2
        ? { slug: "everyday-gifts", name: "Everyday gifts" }
        : { slug: "occasion-gifts", name: "Occasion gifts" };
  }
}

const baseProducts = [
  {
    id: "sculpture-vase",
    name: "Sculpture ceramic vase",
    category: "Decor",
    imageSrc: "/home/products/vase.png",
    amount: 650,
    price: "EGP 650",
    rating: 4.9,
    reviewCount: 28,
    badge: "Our favourite",
  },
  {
    id: "everyday-mug",
    name: "The everyday mug",
    category: "Mugs",
    imageSrc: "/home/products/mug.png",
    amount: 280,
    price: "EGP 280",
    rating: 4.8,
    reviewCount: 46,
    badge: "Bestseller",
  },
  {
    id: "artisan-vase",
    name: "Artisan stoneware vase",
    category: "Decor",
    imageSrc: "/home/products/artisan-vase.jpg",
    amount: 720,
    price: "EGP 720",
    rating: 4.8,
    reviewCount: 16,
    badge: "Sculptural forms",
  },
  {
    id: "antique-mantel-clock",
    name: "Heritage mantel clock",
    category: "Antique",
    imageSrc: "/home/products/antique-clock.jpg",
    amount: 1850,
    price: "EGP 1,850",
    rating: 4.9,
    reviewCount: 24,
    badge: "Vintage inspired",
  },
  {
    id: "ritual-set",
    name: "Slow Sunday ritual set",
    category: "Self-care",
    imageSrc: "/home/products/self-care.png",
    amount: 890,
    price: "EGP 890",
    rating: 4.9,
    reviewCount: 19,
    badge: "New",
  },
  {
    id: "signature-gift",
    name: "The signature gift box",
    category: "Gifting",
    imageSrc: "/home/products/gift-box.png",
    amount: 1250,
    price: "EGP 1,250",
    rating: 5,
    reviewCount: 32,
    badge: "Made to give",
  },
];

// Demo catalogue: size and set variants share the parent product photography.
const productVariants: Record<string, string[]> = {
  "sculpture-vase": [
    "Petite · 16 cm",
    "Classic · 22 cm",
    "Tall · 28 cm",
    "Statement · 34 cm",
    "Pair of vases",
  ],
  "everyday-mug": [
    "Espresso · 100 ml",
    "Coffee · 250 ml",
    "Latte · 350 ml",
    "Tea · 450 ml",
    "Set of two · 250 ml",
  ],
  "artisan-vase": [
    "Mini · 14 cm",
    "Small · 18 cm",
    "Medium · 24 cm",
    "Large · 30 cm",
    "Styling pair",
  ],
  "antique-mantel-clock": [
    "Petite · 18 cm",
    "Classic · 24 cm",
    "Tall · 30 cm",
    "Grand · 36 cm",
    "Statement · 42 cm",
  ],
  "ritual-set": [
    "Discovery set",
    "Daily essentials",
    "Weekend ritual",
    "Complete ritual",
    "Gift duo",
  ],
  "signature-gift": [
    "Little gesture",
    "Signature selection",
    "Celebration edit",
    "Deluxe collection",
    "The complete box",
  ],
};
const priceMultipliers = [0.8, 1, 1.2, 1.4, 1.6];

export const catalogProducts = priceMultipliers.flatMap((multiplier, index) =>
  baseProducts.map((product) => {
    const amount = Math.round((product.amount * multiplier) / 10) * 10;
    const variant = productVariants[product.id]?.[index] ?? "Classic";
    return {
      ...product,
      id: `${product.id}-${index + 1}`,
      name: `${product.name} — ${variant}`,
      imageAlt: product.name,
      categorySlug:
        product.category === "Gifting"
          ? "gifts"
          : product.category.toLowerCase(),
      subcategorySlug: getProductSubcategory(product.id, index).slug,
      subcategory: getProductSubcategory(product.id, index).name,
      amount,
      price: `EGP ${amount.toLocaleString("en-US")}`,
    };
  }),
);

export type CatalogProduct = (typeof catalogProducts)[number];
