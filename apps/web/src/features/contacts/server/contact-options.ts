import "server-only";

import { createContactSchema } from "@repo/zod";

import { apiClient } from "@/lib";

export async function getContactSubjects() {
  const { data, response } = await apiClient.GET("/contacts/subjects");
  if (!response.ok)
    throw new Error(`Failed to load contact subjects (${response.status})`);

  const subjects = createContactSchema.shape.subject.array().parse(data?.data);
  if (subjects.length === 0) throw new Error("No contact subjects configured");
  return subjects;
}
