import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { createZodErrorMap } from "@repo/i18n";

import { formatZodError } from "../utils/zod/formatZodError.js";

interface ZodValidatorOptions {
  getAdditionalInput?: (request: Request) => Record<string, unknown>;
}

export const zodValidatorMiddleware = (
  schema: ZodType,
  { getAdditionalInput }: ZodValidatorOptions = {},
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const additionalInput = getAdditionalInput?.(req) ?? {};
    const result = schema.safeParse(
      {
        body: req.body,
        params: req.params,
        query: req.query,
        ...additionalInput,
      },
      {
        error: createZodErrorMap((key, values) => String(req.t(key, values))),
      },
    );

    if (!result.success) {
      return res.status(400).json({
        status: "fail",
        errors: formatZodError(result.error),
      });
    }

    if (
      typeof result.data === "object" &&
      result.data !== null &&
      "body" in result.data
    ) {
      req.body = result.data.body;
    }

    next();
  };
};
