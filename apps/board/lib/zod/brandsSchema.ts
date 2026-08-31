import { brandSchema } from "@repo/zod";
import type { z } from "zod";

export { brandSchema };
export type brandFormValues = z.infer<typeof brandSchema>;
