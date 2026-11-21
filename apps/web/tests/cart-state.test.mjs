import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [
    fileURLToPath(
      new URL("../src/features/cart/shared/cart-state.ts", import.meta.url),
    ),
  ],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { getNextQuantity, isApiProductId, toCartItems, toCartSnapshot } =
  await import(
    `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
  );

test("calculates the absolute quantity for API writes", () => {
  assert.equal(getNextQuantity(2, 1), 3);
  assert.equal(getNextQuantity(98, 5), 99);
  assert.equal(getNextQuantity(2, -2), 0);
  assert.equal(getNextQuantity(99, 1), 99);
  assert.equal(getNextQuantity(200, -1), 199);
});

test("combines a browser cart quantity with the account cart without exceeding the limit", () => {
  assert.equal(getNextQuantity(3, 2), 5);
  assert.equal(getNextQuantity(98, 4), 99);
});

test("only MongoDB product IDs can be sent to the cart API", () => {
  assert.equal(isApiProductId("507f1f77bcf86cd799439011"), true);
  assert.equal(isApiProductId("home-tools"), false);
});

test("API cart items use the server price and a safe image fallback", () => {
  assert.deepEqual(
    toCartItems({
      items: [
        {
          product: "507f1f77bcf86cd799439011",
          title: "Mug",
          image: null,
          quantity: 2,
          price: 100,
          priceAfterDiscount: 80,
        },
      ],
    }),
    [
      {
        id: "507f1f77bcf86cd799439011",
        name: "Mug",
        imageSrc: "/placeholder.jpg",
        quantity: 2,
        price: 80,
      },
    ],
  );
});

test("a missing server cart is an empty cart", () => {
  assert.deepEqual(toCartItems(null), []);
  assert.deepEqual(toCartSnapshot(null), {
    cartId: null,
    items: [],
    subtotal: 0,
    total: 0,
  });
});

test("checkout receives the server cart ID and totals", () => {
  assert.deepEqual(
    toCartSnapshot({
      _id: "507f1f77bcf86cd799439011",
      items: [],
      subtotal: 100,
      totalPriceAfterDiscount: 80,
    }),
    {
      cartId: "507f1f77bcf86cd799439011",
      items: [],
      subtotal: 100,
      total: 80,
    },
  );
});
