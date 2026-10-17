export type DeliveryMethod = "standard" | "express";

export function getCheckoutTotals(
  items: { price: number; quantity: number }[],
  delivery: DeliveryMethod,
) {
  const subtotal =
    Math.round(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100,
    ) / 100;
  const shipping =
    items.length === 0
      ? 0
      : delivery === "express"
        ? 100
        : subtotal >= 1500
          ? 0
          : 50;
  return {
    subtotal,
    shipping,
    total: Math.round((subtotal + shipping) * 100) / 100,
  };
}
