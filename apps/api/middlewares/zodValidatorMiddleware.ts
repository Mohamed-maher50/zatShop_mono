// zodValidatorMiddleware.ts
import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

import { createZodErrorMap } from "@repo/i18n";

import { formatZodError } from "../utils/zod/formatZodError.js";
import { ar } from "zod/locales";

const validationSources = ["params", "query", "body", "file", "files"] as const;

export type ValidationSource = (typeof validationSources)[number];

type SourceSchemas = Partial<Record<ValidationSource, ZodType>>;

interface ValidationIssue {
  field: string;
  message: string;
}

export type ValidatedRequest = Partial<Record<ValidationSource, unknown>>;

export const hasObjectFields = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && Object.keys(value).length > 0;

interface ZodValidatorOptions {
  validate?: (
    input: Readonly<ValidatedRequest>,
    request: Request,
  ) =>
    | ValidationIssue
    | ValidationIssue[]
    | undefined
    | Promise<ValidationIssue | ValidationIssue[] | undefined>;
}

const getInput = (request: Request, source: ValidationSource): unknown => {
  if (source === "file") return request.file;
  if (source === "files") return request.files;
  return request[source];
};

const setValidatedInput = (
  request: Request,
  source: ValidationSource,
  value: unknown,
): void => {
  if (source === "body") {
    request.body = value;
    return;
  }

  if (source === "params") {
    request.params = value as typeof request.params;
    return;
  }

  if (source === "file") {
    request.file = value as typeof request.file;
    return;
  }

  if (source === "files") {
    request.files = value as typeof request.files;
  }
};

const normalizeValidationIssues = (
  result: ValidationIssue | ValidationIssue[] | undefined,
): ValidationIssue[] => {
  if (!result) {
    return [];
  }

  return Array.isArray(result) ? result : [result];
};

export const zodValidatorMiddleware =
  (schemas: SourceSchemas, { validate }: ZodValidatorOptions = {}) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const validated: ValidatedRequest = {};
    console.log(req.t("validation.invalidElement"));
    for (const source of validationSources) {
      const schema = schemas[source];

      if (!schema) continue;

      const result = await schema.safeParseAsync(getInput(req, source), {
        error: (issus) => {
          if (issus.code === "custom")
            return req.t(issus.message || "validation.invalidValue");

          console.log(issus.message);
          return ar().localeError(issus);
        },
      });
      if (!result.success) {
        return res.status(400).json({
          status: "fail",
          errors: formatZodError(result.error),
        });
      }

      validated[source] = result.data;
    }

    const validationIssues = normalizeValidationIssues(
      await validate?.(validated, req),
    );

    if (validationIssues.length > 0) {
      return res.status(400).json({
        status: "fail",
        errors: validationIssues.reduce<Record<string, string>>(
          (errors, issue) => {
            if (!errors[issue.field]) {
              errors[issue.field] = issue.message;
            }

            return errors;
          },
          {},
        ),
      });
    }

    for (const source of validationSources) {
      if (source in validated) {
        setValidatedInput(req, source, validated[source]);
      }
    }

    res.locals.validated = validated;
    next();
  };
