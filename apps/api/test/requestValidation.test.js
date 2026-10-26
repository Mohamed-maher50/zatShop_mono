import { describe, expect, jest, test } from "@jest/globals";
import { z } from "zod";

import { attachSingleUploadToBody } from "../middlewares/attachUploadToBody.js";
import { validate } from "../middlewares/requestValidation.js";

const createResponse = () => {
  const response = {
    json: jest.fn(),
    status: jest.fn(),
  };

  response.status.mockReturnValue(response);
  return response;
};

describe("request validation", () => {
  test("uses the global Arabic-friendly error handler", async () => {
    const response = createResponse();
    const next = jest.fn();
    const request = {
      body: { name: "ab" },
      t: () => "بيانات الطلب غير صالحة.",
    };

    await validate({
      body: z.object({
        name: z.string().min(3, "يجب ألا يقل الاسم عن 3 أحرف."),
      }),
    })(request, response, next);

    expect(next).not.toHaveBeenCalled();

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      status: "fail",
      message: "بيانات الطلب غير صالحة.",
      errors: { "body.name": ["يجب ألا يقل الاسم عن 3 أحرف."] },
    });
  });

  test("writes parsed values back to the request body", async () => {
    const request = { body: { name: "  Cairo  " } };
    const response = createResponse();
    const next = jest.fn();

    await validate({ body: z.object({ name: z.string().trim() }) })(
      request,
      response,
      next,
    );

    expect(request.body).toEqual({ name: "Cairo" });
    expect(next).toHaveBeenCalledTimes(1);
  });

  test("exposes a single Multer file to body validation without replacing req.file", () => {
    const file = { fieldname: "image", size: 1024 };
    const request = { body: { name: "Cairo" }, file };
    const next = jest.fn();

    attachSingleUploadToBody(request, {}, next);

    expect(request.file).toBe(file);
    expect(request.body).toEqual({ name: "Cairo", uploadedFile: file });
    expect(next).toHaveBeenCalledTimes(1);
  });
});
