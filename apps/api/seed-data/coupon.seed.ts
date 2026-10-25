import { faker } from "@faker-js/faker";

export interface CouponSeed {
  active: boolean;
  discount: number;
  expire: Date;
  name: string;
}

export const createCouponSeed = (): CouponSeed => ({
  active: faker.datatype.boolean(0.8),
  discount: faker.number.int({ max: 70, min: 5 }),
  expire: faker.date.future({ years: 1 }),
  name: `SAVE-${faker.string.alphanumeric({ casing: "upper", length: 8 })}`,
});
