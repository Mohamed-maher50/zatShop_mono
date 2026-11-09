import {
  createGovernmentSchema,
  governmentParamsSchema,
  updateGovernmentSchema,
} from "@repo/zod";
import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createGovernment,
  deleteGovernment,
  getGovernment,
  getGovernments,
  updateGovernment,
} from "../controllers/governmentController.js";
import { validate } from "../middlewares/requestValidation.js";
import { governmentCitiesRoute } from "./CityRoute.js";

const governmentRoute = express.Router();
governmentRoute.use("/:governmentId/cities", governmentCitiesRoute);
governmentRoute.route("/").get(getGovernments);
governmentRoute
  .route("/:id")
  .get(validate({ params: governmentParamsSchema }), getGovernment);

governmentRoute.use(
  authController.auth,
  authController.allowedTo("admin", "manager"),
);
governmentRoute
  .route("/")
  .post(validate({ body: createGovernmentSchema }), createGovernment);
governmentRoute
  .route("/:id")
  .delete(validate({ params: governmentParamsSchema }), deleteGovernment)
  .put(
    validate({
      body: updateGovernmentSchema,
      params: governmentParamsSchema,
    }),
    updateGovernment,
  );

export default governmentRoute;
