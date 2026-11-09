import { cityParamsSchema, governmentParamsSchema } from "@repo/zod";
import express from "express";

import * as authController from "../controllers/authController.js";

import {
  createCity,
  deleteCity,
  getCity,
  getCitys,
  updateCity,
} from "../controllers/CityController.js";
import { validate } from "../middlewares/requestValidation.js";
import {
  createCityRequestSchema,
  updateCityRequestSchema,
} from "../schemas/city/city-request.schema.js";

const citiesRoute = express.Router();
citiesRoute.route("/").get(getCitys);
citiesRoute.route("/by-government/:id").get(
  validate({ params: governmentParamsSchema }),
  (req, _res, next) => {
    // Keep the path constraint when the list handler adds query filters.
    req.filterObject = { $and: [{ government_id: req.params.id }] };
    next();
  },
  getCitys,
);
citiesRoute.route("/:id").get(validate({ params: cityParamsSchema }), getCity);

citiesRoute.use(
  authController.auth,
  authController.allowedTo("admin", "manager"),
);
citiesRoute
  .route("/")
  .post(validate({ body: createCityRequestSchema }), createCity);
citiesRoute
  .route("/:id")
  .delete(validate({ params: cityParamsSchema }), deleteCity)
  .put(
    validate({ body: updateCityRequestSchema, params: cityParamsSchema }),
    updateCity,
  );

export default citiesRoute;
