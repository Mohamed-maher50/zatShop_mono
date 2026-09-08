import type { z } from "zod";

import type { entityIdParamsSchema } from "./shared.schema";

export type EntityIdParams = z.infer<typeof entityIdParamsSchema>;
