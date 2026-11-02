export const categoryScenes = {
  decor: "/home/categories/decor-scene.png",
  antique: "/home/categories/antique-scene.png",
  mugs: "/home/categories/mugs-scene.png",
  selfCare: "/home/self-care.webp",
  gifting: "/home/categories/gifting-scene-v2.png",
  homeTools: "/categories/home-tools.png",
  beautyProducts: "/categories/beauty-products.png",
  printedGoods: "/categories/printed-goods.png",
  antiques: "/categories/antiques.png",
  cleaningSupplies: "/categories/cleaning-supplies.png",
  officeSupplies: "/categories/office-supplies.png",
  accessories: "/categories/accessories.png",
  electricalAppliances: "/categories/electrical-appliances.png",
};

export const catalogCategories = [
  {
    slug: "decor",
    name: "Decor",
    description: "Objects that make a space",
    detail:
      "Sculptural ceramics, artisan textures, and finishing touches for a home that feels like you.",
    image: categoryScenes.decor,
    subcategories: [
      {
        slug: "sculptural-vases",
        name: "Sculptural vases",
        description: "Soft curves and statement silhouettes.",
        image: "/home/products/vase.png",
      },
      {
        slug: "artisan-vases",
        name: "Artisan vases",
        description: "A considered shape. An honest texture.",
        image: "/home/products/artisan-vase.jpg",
      },
      {
        slug: "vase-sets",
        name: "Vase sets",
        description: "Beautifully balanced pairs for your space.",
        image: "/home/ceramics.webp",
      },
    ],
  },
  {
    slug: "antique",
    name: "Antique",
    description: "Character in every detail",
    detail:
      "Vintage-inspired clocks and distinctive details that bring a sense of history to your favourite corner.",
    image: categoryScenes.antique,
    subcategories: [
      {
        slug: "mantel-clocks",
        name: "Mantel clocks",
        description: "Classic proportions, ornamental details.",
        image: "/home/products/antique-clock.jpg",
      },
      {
        slug: "statement-clocks",
        name: "Statement clocks",
        description: "A centrepiece with timeless character.",
        image: categoryScenes.antique,
      },
    ],
  },
  {
    slug: "mugs",
    name: "Mugs",
    description: "A better everyday ritual",
    detail:
      "Find your daily companion, from a little espresso cup to a complete set for slow mornings together.",
    image: categoryScenes.mugs,
    subcategories: [
      {
        slug: "espresso-cups",
        name: "Espresso cups",
        description: "A small cup for a strong start.",
        image: "/home/products/mug.png",
      },
      {
        slug: "everyday-mugs",
        name: "Everyday mugs",
        description: "Your coffee, tea, and everything in between.",
        image: categoryScenes.mugs,
      },
      {
        slug: "mug-sets",
        name: "Mug sets",
        description: "Better moments, shared.",
        image: categoryScenes.mugs,
      },
    ],
  },
  {
    slug: "self-care",
    name: "Self-care",
    description: "Room for a slower moment",
    detail:
      "Explore considered essentials and complete rituals for a little time that is entirely your own.",
    image: categoryScenes.selfCare,
    subcategories: [
      {
        slug: "discovery-sets",
        name: "Discovery sets",
        description: "Small introductions to a new ritual.",
        image: categoryScenes.selfCare,
      },
      {
        slug: "ritual-sets",
        name: "Ritual sets",
        description: "Make your daily pause a little more special.",
        image: "/home/products/self-care.png",
      },
    ],
  },
  {
    slug: "gifts",
    name: "Thoughtful gifts",
    description: "Small gestures. Big feelings.",
    detail:
      "From a little everyday gesture to a celebration worth remembering. Give something with a little more meaning.",
    image: categoryScenes.gifting,
    subcategories: [
      {
        slug: "everyday-gifts",
        name: "Everyday gifts",
        description: "Just because is a good enough reason.",
        image: "/home/products/gift-box.png",
      },
      {
        slug: "occasion-gifts",
        name: "Occasion gifts",
        description: "Thoughtful sets for their special moment.",
        image: categoryScenes.gifting,
      },
    ],
  },
  {
    slug: "home-tools",
    name: "أدوات منزلية",
    description: "كل ما تحتاجه للبيت",
    detail: "اختيارات عملية وأنيقة لتنظيم وتجهيز كل ركن في المنزل.",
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
    slug: "printed-goods",
    name: "مطبوعات",
    description: "تفاصيل ورقية مميزة",
    detail: "مطبوعات فنية ومنتجات ورقية تضيف لمسة شخصية للمكان.",
    image: categoryScenes.printedGoods,
    subcategories: [],
  },
  {
    slug: "antiques",
    name: "أنتيكات",
    description: "قطع لها حكاية",
    detail: "اختيارات كلاسيكية ولمسات قديمة تضيف طابعاً فريداً.",
    image: categoryScenes.antiques,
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
    slug: "office-supplies",
    name: "أدوات مكتبية",
    description: "مساحة عمل مرتبة",
    detail: "مستلزمات مكتبية بسيطة تساعدك على التركيز والتنظيم.",
    image: categoryScenes.officeSupplies,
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
    slug: "electrical-appliances",
    name: "أجهزة كهربائية",
    description: "أجهزة للمهام اليومية",
    detail: "أجهزة صغيرة عملية تجمع بين الأداء والتصميم البسيط.",
    image: categoryScenes.electricalAppliances,
    subcategories: [],
  },
];

export type CatalogCategory = (typeof catalogCategories)[number];
export type CatalogSubcategory = CatalogCategory["subcategories"][number];
