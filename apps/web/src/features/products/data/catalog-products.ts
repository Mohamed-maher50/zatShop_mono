const baseProducts = [
  {
    id: "home-tools",
    name: "Kitchen and home tools",
    category: "أدوات منزلية",
    categorySlug: "home-tools",
    imageSrc: "/categories/home-tools.png",
    amount: 160,
    badge: "Practical pick",
  },
  {
    id: "beauty-products",
    name: "Beauty essentials",
    category: "مستحضرات",
    categorySlug: "beauty-products",
    imageSrc: "/categories/beauty-products.png",
    amount: 190,
    badge: "Daily care",
  },
  {
    id: "cleaning-supplies",
    name: "Home cleaning essentials",
    category: "منظفات",
    categorySlug: "cleaning-supplies",
    imageSrc: "/categories/cleaning-supplies.png",
    amount: 70,
    badge: "Home essential",
  },
  {
    id: "antiques",
    name: "Classic antique piece",
    category: "أنتيكات",
    categorySlug: "antiques",
    imageSrc: "/categories/antiques.png",
    amount: 420,
    badge: "Classic style",
  },
  {
    id: "electrical-appliances",
    name: "Everyday electrical appliance",
    category: "أجهزة كهربائية",
    categorySlug: "electrical-appliances",
    imageSrc: "/categories/electrical-appliances.png",
    amount: 650,
    badge: "Home appliance",
  },
  {
    id: "accessories",
    name: "Everyday accessory",
    category: "إكسسوارات",
    categorySlug: "accessories",
    imageSrc: "/categories/accessories.png",
    amount: 230,
    badge: "Finishing touch",
  },
  {
    id: "toys",
    name: "Children's toy set",
    category: "ألعاب",
    categorySlug: "toys",
    imageSrc: "/categories/toys.png",
    amount: 140,
    badge: "Playtime",
  },
] as const;

const priceMultipliers = [0.8, 1, 1.2, 1.4, 1.6];

export interface CatalogProductRecord {
  amount: number;
  badge: string;
  category: string;
  categorySlug: string;
  id: string;
  imageAlt: string;
  imageSrc: string;
  name: string;
  price: string;
  rating: number;
  reviewCount: number;
  subcategory?: string;
  subcategorySlug?: string;
}

export const catalogProducts: CatalogProductRecord[] = priceMultipliers.flatMap(
  (multiplier, index) =>
    baseProducts.map((product) => {
      const amount = Math.round((product.amount * multiplier) / 10) * 10;

      return {
        ...product,
        id: `${product.id}-${index + 1}`,
        imageAlt: product.name,
        name: `${product.name} — ${index + 1}`,
        price: `EGP ${amount.toLocaleString("en-US")}`,
        amount,
        rating: 4.5 + (index % 5) * 0.1,
        reviewCount: 12 + index * 7,
        subcategory: undefined,
        subcategorySlug: undefined,
      };
    }),
);

export type CatalogProduct = (typeof catalogProducts)[number];
