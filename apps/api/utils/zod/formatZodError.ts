import type { ZodError } from "zod";

export const formatZodError = (error: ZodError) => {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const path = issue.path.join(".");

    if (!acc[path]) {
      acc[path] = issue.message;
    }

    return acc;
  }, {});
};
