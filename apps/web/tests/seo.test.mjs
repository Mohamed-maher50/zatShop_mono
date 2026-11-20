import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("../src/app/seo.ts", import.meta.url))],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { getLocalizedAlternates, getProductStructuredData } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

test("public routes have a self canonical and real locale alternates", () => {
  assert.deepEqual(
    getLocalizedAlternates("/products", "ar", "https://zat.example", [
      "ar",
      "en",
    ]),
    {
      canonical: "https://zat.example/ar/products",
      languages: {
        ar: "https://zat.example/ar/products",
        en: "https://zat.example/en/products",
      },
    },
  );
  assert.deepEqual(
    getLocalizedAlternates("/products/123", "en", "https://zat.example"),
    { canonical: "https://zat.example/en/products/123" },
  );
});

test("product structured data reflects the purchasable product", () => {
  const product = {
    title: "Ceramic mug",
    description: "A handmade mug",
    imageCover: { url: "/products/mug.jpg" },
    images: [
      { url: "/products/mug.jpg" },
      { url: "https://cdn.example/mug-2.jpg" },
    ],
    category: { name: "Home" },
    price: 200,
    priceAfterDiscount: 150,
    stock: 0,
  };
  assert.deepEqual(
    getProductStructuredData(product, "https://zat.example/en/products/123"),
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Ceramic mug",
      description: "A handmade mug",
      image: [
        "https://zat.example/products/mug.jpg",
        "https://cdn.example/mug-2.jpg",
      ],
      offers: {
        "@type": "Offer",
        url: "https://zat.example/en/products/123",
        price: 150,
        priceCurrency: "EGP",
        availability: "https://schema.org/OutOfStock",
      },
    },
  );
});
