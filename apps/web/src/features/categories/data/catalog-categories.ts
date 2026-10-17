export const categoryScenes = {
  decor: "/home/categories/decor-scene.png",
  antique: "/home/categories/antique-scene.png",
  mugs: "/home/categories/mugs-scene.png",
  selfCare: "/home/self-care.webp",
  gifting: "/home/ceramics.webp",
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
];

export type CatalogCategory = (typeof catalogCategories)[number];
export type CatalogSubcategory = CatalogCategory["subcategories"][number];
