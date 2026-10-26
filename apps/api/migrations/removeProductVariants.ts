import mongoose, { type Types } from "mongoose";

import { dbConnection } from "../config/database.js";

interface Image {
  alt?: string;
  id?: string;
  url?: string;
}

interface LegacyVariant {
  images?: Image[];
  price?: unknown;
  priceAfterDiscount?: unknown;
  sold?: unknown;
  stock?: unknown;
}

interface LegacyProduct {
  _id: Types.ObjectId;
  images?: Image[];
  price?: unknown;
  priceAfterDiscount?: unknown;
  sold?: unknown;
  stock?: unknown;
  variants?: LegacyVariant[];
}

interface LegacyCartItem {
  image?: string;
  price?: unknown;
  priceAfterDiscount?: unknown;
  product?: Types.ObjectId;
  quantity?: unknown;
  title?: string;
}

interface CartItemForMigration {
  image?: string;
  price: number;
  priceAfterDiscount?: number;
  product: Types.ObjectId;
  quantity: number;
  title: string;
}

const numberOr = (value: unknown, fallback = 0): number => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const imageList = (images: Image[] = []): Image[] =>
  images.filter((image): image is Image & { url: string } =>
    Boolean(image.url),
  );

const uniqueImages = (images: Image[]): Image[] => {
  const seen = new Set<string>();
  return images.filter((image) => {
    if (!image.url || seen.has(image.url)) return false;
    seen.add(image.url);
    return true;
  });
};

const directProductFields = (product: LegacyProduct) => {
  const variants = product.variants ?? [];
  const prices = variants
    .map((variant) => numberOr(variant.price, Number.NaN))
    .filter(Number.isFinite);
  const priceCandidates = [
    ...prices,
    numberOr(product.price, Number.NaN),
  ].filter(Number.isFinite);
  const price = priceCandidates.length > 0 ? Math.min(...priceCandidates) : 0;
  const discounts = variants
    .map((variant) => numberOr(variant.priceAfterDiscount, Number.NaN))
    .filter((discount) => Number.isFinite(discount) && discount < price);
  const productDiscount = numberOr(product.priceAfterDiscount, Number.NaN);
  if (Number.isFinite(productDiscount) && productDiscount < price) {
    discounts.push(productDiscount);
  }

  return {
    images: uniqueImages([
      ...imageList(product.images),
      ...variants.flatMap((variant) => imageList(variant.images)),
    ]),
    price,
    priceAfterDiscount:
      discounts.length > 0 ? Math.min(...discounts) : undefined,
    sold:
      numberOr(product.sold) +
      variants.reduce((total, variant) => total + numberOr(variant.sold), 0),
    stock:
      numberOr(product.stock) +
      variants.reduce((total, variant) => total + numberOr(variant.stock), 0),
  };
};

const run = async (): Promise<void> => {
  if (process.env.CONFIRM_REMOVE_VARIANTS !== "true") {
    throw new Error(
      "Set CONFIRM_REMOVE_VARIANTS=true before running this database migration.",
    );
  }

  await dbConnection();
  const database = mongoose.connection.db;
  if (!database) throw new Error("Database connection is unavailable.");

  const products = database.collection<LegacyProduct>("products");
  const productValues = new Map<
    string,
    ReturnType<typeof directProductFields>
  >();
  let migratedProducts = 0;

  for await (const product of products.find({ variants: { $exists: true } })) {
    const values = directProductFields(product);
    productValues.set(product._id.toString(), values);
    await products.updateOne(
      { _id: product._id },
      {
        $set: values,
        $unset: { options: "", variants: "" },
      },
    );
    migratedProducts += 1;
  }

  const carts = database.collection<{
    _id: Types.ObjectId;
    items?: LegacyCartItem[];
    couponValue?: unknown;
  }>("carts");
  let migratedCarts = 0;
  for await (const cart of carts.find({
    "items.variantSku": { $exists: true },
  })) {
    const items = new Map<string, CartItemForMigration>();
    for (const item of cart.items ?? []) {
      if (!item.product) continue;
      const key = item.product.toString();
      const product = productValues.get(key);
      const current = items.get(key);
      const quantity = Math.max(1, numberOr(item.quantity, 1));
      const price = product?.price ?? numberOr(item.price);
      const priceAfterDiscount =
        product?.priceAfterDiscount ??
        numberOr(item.priceAfterDiscount, Number.NaN);
      items.set(key, {
        image: product ? undefined : item.image,
        price,
        ...(Number.isFinite(priceAfterDiscount) && priceAfterDiscount < price
          ? { priceAfterDiscount }
          : {}),
        product: item.product,
        quantity: (current?.quantity ?? 0) + quantity,
        title: item.title ?? "Product",
      });
    }

    const normalizedItems = [...items.values()].map((item) => ({
      ...item,
      subtotal: (item.priceAfterDiscount ?? item.price) * item.quantity,
    }));
    const subtotal = normalizedItems.reduce(
      (total, item) => total + item.subtotal,
      0,
    );
    const couponValue = numberOr(cart.couponValue);
    const totalPriceAfterDiscount = Number(
      (subtotal * (1 - Math.min(Math.max(couponValue, 0), 100) / 100)).toFixed(
        2,
      ),
    );

    await carts.updateOne(
      { _id: cart._id },
      { $set: { items: normalizedItems, subtotal, totalPriceAfterDiscount } },
    );
    migratedCarts += 1;
  }

  const orders = database.collection<{
    _id: Types.ObjectId;
    cartItems?: Record<string, unknown>[];
  }>("orders");
  let migratedOrders = 0;
  for await (const order of orders.find({
    "cartItems.variantSku": { $exists: true },
  })) {
    const cartItems = (order.cartItems ?? []).map(
      ({ variant: _variant, variantSku: _variantSku, ...item }) => item,
    );
    await orders.updateOne({ _id: order._id }, { $set: { cartItems } });
    migratedOrders += 1;
  }

  console.log(
    `Removed product variants from ${migratedProducts} products, ${migratedCarts} carts, and ${migratedOrders} orders.`,
  );
};

run()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
