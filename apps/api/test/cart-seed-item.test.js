import { describe, expect, test } from "@jest/globals";
import { Types } from "mongoose";

import { createCartItemSeed } from "../seed-data/cart.seed.js";

describe("cart seed items", () => {
  test("normalizes a product without a discount", () => {
    const productId = new Types.ObjectId();
    const item = createCartItemSeed({
      _id: productId,
      imageCover: { url: "/product.webp" },
      price: 100,
      priceAfterDiscount: null,
      title: "Ceramic bowl",
    });

    expect(item).toMatchObject({
      price: 100,
      priceAfterDiscount: undefined,
      product: productId,
      subtotal: 100,
    });
  });

  test("uses the discounted price when present", () => {
    const item = createCartItemSeed({
      _id: new Types.ObjectId(),
      imageCover: { url: "/product.webp" },
      price: 100,
      priceAfterDiscount: 75,
      title: "Ceramic bowl",
    });

    expect(item.subtotal).toBe(75);
  });
});
