import { z } from "zod";
import { createContactSchema, updateContactSchema } from "./contacts.schema";

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
