import type { ErrorRequestHandler } from "express-zod-safe";
import validate, { setGlobalOptions } from "express-zod-safe";

const validationErrorHandler: ErrorRequestHandler = (errors, _req, res) => {
  res.status(400).json({
    status: "fail",
    message: "بيانات الطلب غير صالحة.",
    errors: errors.flatMap(({ errors: zodError }) =>
      zodError.issues.map((issue) => issue.message),
    ),
  });
};

setGlobalOptions({
  defaultSchemaObject: "lax",
  handler: validationErrorHandler,
  missingSchemaBehavior: "any",
});

export { validate };
