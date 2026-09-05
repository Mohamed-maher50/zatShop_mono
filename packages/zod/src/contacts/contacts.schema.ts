import z from "zod";
import { mongoObjectIdSchema } from "../shared";

export const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name must be at most 100 characters long"),
  email: z.email(),
  subject: z.enum(["product", "order", "feedback", "partnership", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters long")
    .max(1000, "Message must be at most 1000 characters long"),
});
export const updateContactSchema = createContactSchema.partial();

export const createContactRequestSchema = z.object({
  body: createContactSchema,
});

export const updateContactRequestSchema = z
  .object({
    params: z.object({ id: mongoObjectIdSchema }),
    body: updateContactSchema,
  })
  .refine(({ body }) => Object.keys(body).length > 0, {
    message: "Provide at least one contact field to update",
    path: ["body"],
  });

export const deleteContactRequestSchema = z.object({
  params: z.object({ id: mongoObjectIdSchema }),
});

export const toggleContactStatusRequestSchema = z.object({
  params: z.object({ id: mongoObjectIdSchema }),
  body: z.object({
    status: z.enum(["open", "closed"]),
  }),
});
