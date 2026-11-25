import type { RequestHandler } from "express";
import type { Model, QueryFilter } from "mongoose";

import asyncHandler from "express-async-handler";

import { ApiFeatures } from "../utils/apiFeatures.js";

export const listLocations = <TDocument>(
  model: Model<TDocument>,
): RequestHandler =>
  asyncHandler(async (request, response) => {
    const filter = (request.filterObject ?? {}) as QueryFilter<TDocument>;
    const features = new ApiFeatures(model.find(filter), request.query)
      .filter()
      .search(model.modelName)
      .limitFields()
      .sort();
    const documents = await features.mongooseQuery;

    response.status(200).json({ data: documents, results: documents.length });
  });
