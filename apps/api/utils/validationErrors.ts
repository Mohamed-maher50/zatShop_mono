import type { ZodIssue } from "zod";

import type { ValidationErrors } from "./apiError.js";

const ROOT_ERROR_FIELD = "_root";

const appendMessage = (
  errors: ValidationErrors,
  field: string,
  message: string,
): void => {
  errors[field] = [...(errors[field] ?? []), message];
};

export const mapZodIssuesToValidationErrors = (
  issues: readonly ZodIssue[],
  source?: string,
): ValidationErrors => {
  const errors: ValidationErrors = {};

  for (const issue of issues) {
    const path = issue.path.map(String);
    const field = [source, ...path].filter(Boolean).join(".");

    appendMessage(errors, field || ROOT_ERROR_FIELD, issue.message);
  }

  return errors;
};

export const mergeValidationErrors = (
  target: ValidationErrors,
  source: ValidationErrors,
): ValidationErrors => {
  for (const [field, messages] of Object.entries(source)) {
    for (const message of messages) {
      appendMessage(target, field, message);
    }
  }

  return target;
};
