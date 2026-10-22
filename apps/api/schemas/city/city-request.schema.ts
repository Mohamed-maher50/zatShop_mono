import { z } from "zod";

import { createCitySchema, updateCitySchema } from "@repo/zod";

import { GovernmentModel } from "../../models/governmentModel.js";

const verifyGovernmentExists = async (
  city: { government_id?: string },
  context: z.RefinementCtx,
): Promise<void> => {
  if (!city.government_id) return;

  const government = await GovernmentModel.exists({
    _id: city.government_id,
  });

  if (!government) {
    context.addIssue({
      code: "custom",
      message: "المحافظة المحددة غير موجودة.",
      path: ["government_id"],
    });
  }
};

export const createCityRequestSchema = createCitySchema.superRefine(
  verifyGovernmentExists,
);
export const updateCityRequestSchema = updateCitySchema.superRefine(
  verifyGovernmentExists,
);
