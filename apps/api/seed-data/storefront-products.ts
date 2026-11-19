import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import { CategoryModel } from "../models/categoryModel.js";
import { ProductModel } from "../models/productModel.js";
import SubCategory from "../models/subCategoryModel.js";

type SeedCollection = readonly [
  slug: string,
  name: string,
  categoryImage: string,
  productImage: string,
  description: string,
  products: readonly string[],
  startPrice: number,
];

const storefrontCollections = [
  [
    "home-tools",
    "أدوات منزلية",
    "/categories/home-tools.png",
    "/categories/home-tools.png",
    "أدوات منزلية عملية تجعل ترتيب البيت وتحضير الطعام أسهل كل يوم.",
    [
      "طقم أدوات مطبخ سيليكون",
      "صندوق تنظيم متعدد الاستخدام",
      "سلة غسيل قابلة للطي",
      "منظم أدراج خشبي",
      "ميزان مطبخ رقمي",
      "طقم علب حفظ الطعام",
    ],
    160,
  ],
  [
    "beauty-products",
    "مستحضرات تجميل",
    "/categories/beauty-products.png",
    "/categories/beauty-products.png",
    "اختيارات تجميل وعناية يومية تمنحك إطلالة طبيعية ومتألقة.",
    [
      "كريم أساس خفيف",
      "أحمر شفاه وردي",
      "لوحة ظلال عيون",
      "ماسكارا كثيفة",
      "سيروم فيتامين سي",
      "فرش مكياج احترافية",
    ],
    190,
  ],
  [
    "antiques",
    "أنتيكات",
    "/categories/antiques.png",
    "/categories/antiques.png",
    "قطع أنتيك مستوحاة من الطابع الكلاسيكي لإثراء زوايا المنزل.",
    [
      "ساعة حائط كلاسيكية",
      "صندوق مجوهرات عتيق",
      "فانوس نحاسي",
      "خريطة قديمة مؤطرة",
      "هاتف ديكوري قديم",
      "تمثال حصان برونزي",
    ],
    420,
  ],
  [
    "cleaning-supplies",
    "منظفات",
    "/categories/cleaning-supplies.png",
    "/categories/cleaning-supplies.png",
    "حلول تنظيف فعالة للاستخدام اليومي تمنح منزلك انتعاشًا ونظامًا.",
    [
      "منظف أرضيات برائحة الليمون",
      "بخاخ زجاج لامع",
      "منظف مطبخ مركز",
      "طقم إسفنج تنظيف",
      "مناديل تنظيف متعددة",
      "سلة أدوات تنظيف",
    ],
    70,
  ],
  [
    "accessories",
    "إكسسوارات",
    "/categories/accessories.png",
    "/categories/accessories.png",
    "إكسسوارات بسيطة تضيف أناقة عملية إلى إطلالتك اليومية.",
    [
      "ساعة يد جلدية",
      "حقيبة كتف صغيرة",
      "محفظة جلدية",
      "نظارة شمسية",
      "حزام أنيق",
      "وشاح قطني ناعم",
    ],
    230,
  ],
  [
    "electrical-appliances",
    "أجهزة كهربائية",
    "/categories/electrical-appliances.png",
    "/categories/electrical-appliances.png",
    "أجهزة كهربائية موثوقة تلبي احتياجات المطبخ والمنزل اليومية.",
    [
      "غلاية كهربائية ستانلس",
      "خلاط يدوي",
      "مكواة بخار",
      "مروحة مكتب صغيرة",
      "ماكينة قهوة منزلية",
      "قلاية هوائية",
    ],
    650,
  ],
  [
    "toys",
    "ألعاب",
    "/categories/toys.png",
    "/categories/toys.png",
    "ألعاب مختارة تضيف متعة آمنة ومبهجة إلى وقت اللعب والهدايا.",
    [
      "لعبة حلقات خشبية ملونة",
      "سيارة خشبية صغيرة",
      "مكعبات بناء للأطفال",
      "دمية أرنب ناعمة",
      "لعبة تركيب الأشكال",
      "طقم ألعاب تعليمية",
    ],
    140,
  ],
] as const satisfies readonly SeedCollection[];

async function removeInactiveStorefrontCategories() {
  const storefrontSlugs = storefrontCollections.map(([slug]) => slug);
  const staleCategories = await CategoryModel.find({
    slug: { $nin: storefrontSlugs },
  })
    .select("_id")
    .lean();
  const staleCategoryIds = staleCategories.map((category) => category._id);

  if (staleCategoryIds.length === 0) {
    return { categories: 0, products: 0, subcategories: 0 };
  }

  const [products, subcategories, categories] = await Promise.all([
    ProductModel.deleteMany({ category: { $in: staleCategoryIds } }),
    SubCategory.deleteMany({ category: { $in: staleCategoryIds } }),
    CategoryModel.deleteMany({ _id: { $in: staleCategoryIds } }),
  ]);

  return {
    categories: categories.deletedCount,
    products: products.deletedCount,
    subcategories: subcategories.deletedCount,
  };
}

export async function seedStorefrontProducts() {
  let created = 0;
  let updated = 0;
  const removed = await removeInactiveStorefrontCategories();
  for (const collection of storefrontCollections) {
    const [
      slug,
      name,
      categoryImage,
      productImage,
      description,
      products,
      startPrice,
    ] = collection;
    const category = await CategoryModel.findOneAndUpdate(
      { slug },
      { $set: { image: categoryImage, name }, $setOnInsert: { slug } },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
    if (!category) throw new Error("Unable to seed category " + slug);
    const result = await ProductModel.bulkWrite(
      products.map((title, index) => {
        const price = startPrice + index * 75;
        const productSlug = "storefront-" + slug + "-" + (index + 1);
        return {
          updateOne: {
            filter: { slug: productSlug },
            update: {
              $set: {
                category: category._id,
                description,
                imageCover: { url: productImage },
                images: [{ alt: title, url: productImage }],
                isFreeShipping: true,
                price,
                priceAfterDiscount:
                  index === products.length - 1 ? price - 40 : undefined,
                ratingsAverage: 4.5 + (index % 5) * 0.1,
                ratingsQuantity: 12 + index * 7,
                sold: 8 + index * 4,
                stock: 20 + index * 3,
                title,
              },
              $setOnInsert: { slug: productSlug },
            },
            upsert: true,
          },
        };
      }),
    );
    created += result.upsertedCount;
    updated += result.modifiedCount;
  }
  return {
    created,
    removed,
    total: storefrontCollections.reduce(
      (count, collection) => count + collection[5].length,
      0,
    ),
    updated,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const databaseUri = process.env.DB_URI;
  if (!databaseUri)
    throw new Error("DB_URI must be configured to seed storefront products.");
  try {
    await mongoose.connect(databaseUri);
    const result = await seedStorefrontProducts();
    console.log(
      "تم تجهيز " +
        result.total +
        " منتجًا: " +
        result.created +
        " جديد و" +
        result.updated +
        " محدّث، مع حذف " +
        result.removed.products +
        " منتجًا و" +
        result.removed.categories +
        " تصنيفًا قديمًا.",
    );
  } finally {
    await mongoose.disconnect();
  }
}
