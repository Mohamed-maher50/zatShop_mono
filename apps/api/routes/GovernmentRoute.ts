import express from "express";
import {
  createGovernmentSchema,
  governmentParamsSchema,
  updateGovernmentSchema,
} from "@repo/zod";

import * as authController from "../controllers/authController.js";
import {
  createGovernment,
  deleteGovernment,
  getGovernment,
  getGovernments,
  updateGovernment,
} from "../controllers/governmentController.js";
import { validate } from "../middlewares/requestValidation.js";

const governmentRoute = express.Router();
governmentRoute.use(
  authController.auth,
  authController.allowedTo("admin", "manager"),
);
governmentRoute
  .route("/")
  .get(getGovernments)
  .post(validate({ body: createGovernmentSchema }), createGovernment);
governmentRoute
  .route("/:id")
  .get(validate({ params: governmentParamsSchema }), getGovernment)
  .delete(validate({ params: governmentParamsSchema }), deleteGovernment)
  .put(
    validate({
      body: updateGovernmentSchema,
      params: governmentParamsSchema,
    }),
    updateGovernment,
  );

export default governmentRoute;
