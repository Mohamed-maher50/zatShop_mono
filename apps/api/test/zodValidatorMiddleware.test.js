import { describe, expect, jest, test } from "@jest/globals";
import { z } from "zod";

import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const createResponse = () => {
  const response = {
    json: jest.fn(),
    locals: {},
    status: jest.fn(),
  };

  response.status.mockReturnValue(response);

  return response;
};

const invokeMiddleware = async ({ options, request, schemas }) => {
  const response = createResponse();
  const next = jest.fn();

  await zodValidatorMiddleware(schemas, options)(request, response, next);

  return { next, response };
};

describe("zodValidatorMiddleware", () => {
  test("returns field-only errors without a body prefix", async () => {
    const { next, response } = await invokeMiddleware({
      request: {
        body: { email: "not-an-email" },
        t: (key) => key,
      },
      schemas: {
        body: z.object({ email: z.email() }),
      },
    });

    const [payload] = response.json.mock.calls[0];

    expect(response.status).toHaveBeenCalledWith(400);
    expect(payload.errors).toHaveProperty("email");
    expect(payload.errors).not.toHaveProperty("body.email");
    expect(next).not.toHaveBeenCalled();
  });

  test("writes parsed values to the request and res.locals.validated", async () => {
    const request = {
      body: { name: "  Cairo  " },
      params: { id: "42" },
      t: (key) => key,
    };

    const { next, response } = await invokeMiddleware({
      request,
      schemas: {
        body: z.object({ name: z.string().trim() }),
        params: z.object({ id: z.string() }),
      },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(request.body).toEqual({ name: "Cairo" });
    expect(response.locals.validated).toEqual({
      body: { name: "Cairo" },
      params: { id: "42" },
    });
  });

  test("validates multer files independently from the body", async () => {
    const files = {
      images: [{ fieldname: "images", size: 1024 }],
    };
    const request = { files, t: (key) => key };

    const { next, response } = await invokeMiddleware({
      request,
      schemas: {
        files: z.object({
          images: z.array(
            z.object({
              fieldname: z.literal("images"),
              size: z.number().positive(),
            }),
          ),
        }),
      },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.locals.validated).toEqual({ files });
  });

  test("returns cross-source validation errors under an explicit field", async () => {
    const { next, response } = await invokeMiddleware({
      options: {
        validate: () => ({
          field: "image",
          message: "An image is required",
        }),
      },
      request: { body: {}, t: (key) => key },
      schemas: {
        body: z.object({ name: z.string().optional() }),
        file: z.unknown().optional(),
      },
    });

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      errors: { image: "An image is required" },
      status: "fail",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
