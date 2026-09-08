import type { ZodError, ZodIssue } from "zod";

export const formatZodIssues = (
  issues: readonly Pick<ZodIssue, "message" | "path">[],
) => {
  return issues.reduce<Record<string, string>>((acc, issue) => {
    const path = issue.path.join(".") || "_form";

    if (!acc[path]) {
      acc[path] = issue.message;
    }

    return acc;
  }, {});
};

export const formatZodError = (error: ZodError) =>
  formatZodIssues(error.issues);
