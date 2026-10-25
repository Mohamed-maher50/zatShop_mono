import { faker } from "@faker-js/faker";

export interface CouponSeed {
  active: boolean;
  discount: number;
  expire: Date;
  name: string;
  type: "percentage";
}

export const createCouponSeed = (): CouponSeed => ({
  active: true,
  discount: faker.number.int({ max: 70, min: 5 }),
  expire: faker.date.future({ years: 1 }),
  name: `SAVE-${faker.string.alphanumeric({ casing: "upper", length: 8 })}`,
  type: "percentage",
});
