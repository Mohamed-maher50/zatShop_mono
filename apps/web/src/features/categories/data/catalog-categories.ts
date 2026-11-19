export const categoryScenes = {
  accessories: "/categories/accessories.png",
  antiques: "/categories/antiques.png",
  beautyProducts: "/categories/beauty-products.png",
  cleaningSupplies: "/categories/cleaning-supplies.png",
  electricalAppliances: "/categories/electrical-appliances.png",
  homeTools: "/categories/home-tools.png",
  toys: "/categories/toys.png",
};

interface CatalogSubcategoryDefinition {
  description: string;
  image: string;
  name: string;
  slug: string;
}

interface CatalogCategoryDefinition {
  description: string;
  detail: string;
  image: string;
  name: string;
  slug: string;
  subcategories: CatalogSubcategoryDefinition[];
}

export const catalogCategories: readonly CatalogCategoryDefinition[] = [
  {
    slug: "home-tools",
    name: "أدوات منزلية",
    description: "كل ما تحتاجه للبيت",
    detail: "اختيارات عملية لتنظيم وتجهيز كل ركن في المنزل.",
    image: categoryScenes.homeTools,
    subcategories: [],
  },
  {
    slug: "beauty-products",
    name: "مستحضرات",
    description: "عناية يومية بسيطة",
    detail: "أساسيات العناية والجمال لاستخدام يومي مريح.",
    image: categoryScenes.beautyProducts,
    subcategories: [],
  },
  {
    slug: "cleaning-supplies",
    name: "منظفات",
    description: "نظافة بترتيب",
    detail: "أساسيات نظافة عملية ومختارة بعناية للبيت.",
    image: categoryScenes.cleaningSupplies,
    subcategories: [],
  },
  {
    slug: "antiques",
    name: "أنتيكات",
    description: "قطع لها حكاية",
    detail: "اختيارات كلاسيكية ولمسات قديمة تضيف طابعًا فريدًا.",
    image: categoryScenes.antiques,
    subcategories: [],
  },
  {
    slug: "electrical-appliances",
    name: "أجهزة كهربائية",
    description: "أجهزة للمهام اليومية",
    detail: "أجهزة صغيرة عملية تجمع بين الأداء والتصميم البسيط.",
    image: categoryScenes.electricalAppliances,
    subcategories: [],
  },
  {
    slug: "accessories",
    name: "إكسسوارات",
    description: "تفاصيل تكمل إطلالتك",
    detail: "إكسسوارات هادئة وأنيقة تضيف لمسة مميزة كل يوم.",
    image: categoryScenes.accessories,
    subcategories: [],
  },
  {
    slug: "toys",
    name: "ألعاب",
    description: "مرح وتعلّم للأطفال",
    detail: "ألعاب مختارة لوقت لعب ممتع وهدايا جميلة.",
    image: categoryScenes.toys,
    subcategories: [],
  },
] as const;

export type CatalogCategory = (typeof catalogCategories)[number];
export type CatalogSubcategory = CatalogCategory["subcategories"][number];
