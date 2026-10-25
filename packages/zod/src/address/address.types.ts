import type { z } from "zod";

import type {
  addressParamsSchema,
  addressSchema,
  createAddressSchema,
  updateAddressSchema,
} from "./address.schema";

export type Address = z.infer<typeof addressSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
export type AddressParams = z.infer<typeof addressParamsSchema>;
