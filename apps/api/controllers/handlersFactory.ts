import type { Request, RequestHandler } from "express";
import type {
  Model,
  PopulateOptions,
  QueryFilter,
  UpdateQuery,
} from "mongoose";

import asyncHandler from "express-async-handler";

import type { QueryParameters } from "../utils/apiFeatures.js";
import { ApiFeatures } from "../utils/apiFeatures.js";
import { ApiError } from "../utils/apiError.js";

type PopulateOptionsInput =
  string | PopulateOptions | Array<string | PopulateOptions>;
type NormalizedPopulateOptions =
  PopulateOptions | Array<string | PopulateOptions>;

interface ImageFields {
  imageCover?: unknown;
  images?: unknown;
}

const isPropertyBag = (value: unknown): value is Record<PropertyKey, unknown> =>
  value !== null && (typeof value === "object" || typeof value === "function");

const getModelName = (document: unknown): string | undefined => {
  if (!isPropertyBag(document)) {
    return undefined;
  }

  const constructorValue = document.constructor;

  if (!isPropertyBag(constructorValue)) {
    return undefined;
  }

  const { modelName } = constructorValue;

  return typeof modelName === "string" ? modelName : undefined;
};

const setImageUrl = (document: unknown): void => {
  if (!isPropertyBag(document)) {
    return;
  }

  const mutableDocument: ImageFields = document;

  if (typeof mutableDocument.imageCover === "string") {
    mutableDocument.imageCover = { url: mutableDocument.imageCover };
  }

  if (Array.isArray(mutableDocument.images)) {
    mutableDocument.images = mutableDocument.images.map((image) =>
      typeof image === "string" ? { url: image } : image,
    );
  }
};

const isProduct = (document: unknown): boolean =>
  getModelName(document) === "Product";

const isProductsCollection = <TDocument>(model: Model<TDocument>): boolean =>
  model.collection.collectionName === "products";

const normalizePopulateOptions = (
  populateOptions: PopulateOptionsInput,
): NormalizedPopulateOptions =>
  typeof populateOptions === "string"
    ? populateOptions.split(" ")
    : populateOptions;

const requestFilter = <TDocument>(request: Request): QueryFilter<TDocument> =>
  (request.filterObject ?? {}) as QueryFilter<TDocument>;

const requestBodyUpdate = <TDocument>(
  request: Request,
): UpdateQuery<TDocument> => request.body as UpdateQuery<TDocument>;

// @desc    Soft delete a document (sets isDeleted: true)
export const softDeleteOne = <TDocument>(
  model: Model<TDocument>,
): RequestHandler =>
  asyncHandler(async (request, response, next) => {
    const document = await model.findByIdAndUpdate(request.params.id, {
      isDeleted: true,
    } as UpdateQuery<TDocument>);

    if (!document) {
      return next(
        new ApiError(
          `No document found for this id: ${request.params.id}`,
          404,
        ),
      );
    }

    response.status(204).send();
  });

// @desc    Permanently delete a document
export const deleteOne = <TDocument>(model: Model<TDocument>): RequestHandler =>
  asyncHandler(async (request, response, next) => {
    const document = await model.findByIdAndDelete(request.params.id);

    if (!document) {
      return next(
        new ApiError(
          `No document found for this id: ${request.params.id}`,
          404,
        ),
      );
    }

    response.status(204).send();
  });

// @desc    Update a single document
export const updateOne = <TDocument>(
  model: Model<TDocument>,
  populatePath?: string,
): RequestHandler =>
  asyncHandler(async (request, response, next) => {
    const document = await model.findByIdAndUpdate(
      request.params.id,
      requestBodyUpdate<TDocument>(request),
      {
        new: true,
      },
    );

    if (!document) {
      return next(
        new ApiError(
          `No document found for this id: ${request.params.id}`,
          404,
        ),
      );
    }

    const savedDocument = await document.save();

    if (populatePath) {
      await model.populate(savedDocument, populatePath);
    }

    if (isProduct(savedDocument)) {
      setImageUrl(savedDocument);
    }

    response.status(200).json({ data: savedDocument });
  });

// @desc    Create a new document
export const createOne = <TDocument>(
  model: Model<TDocument>,
  populatePath?: string,
): RequestHandler =>
  asyncHandler(async (request, response) => {
    const newDocument = await model.create(request.body);

    if (populatePath) {
      await model.populate(newDocument, populatePath);
    }

    if (isProduct(newDocument)) {
      setImageUrl(newDocument);
    }

    response.status(201).json({ data: newDocument });
  });

// @desc    Get a single document by ID
export const getOne = <TDocument>(
  model: Model<TDocument>,
  populateOptions?: PopulateOptionsInput,
): RequestHandler =>
  asyncHandler(async (request, response, next) => {
    const { id } = request.params;
    let query = model.findById(id);

    if (populateOptions) {
      query = query.populate(normalizePopulateOptions(populateOptions));
    }

    const document = await query;

    if (!document) {
      return next(new ApiError(`No document for this id ${id}`, 404));
    }

    if (isProduct(document)) {
      setImageUrl(document);
    }

    response.status(200).json({ data: document });
  });

// @desc    Get all documents with filtering, searching, sorting, and pagination
export const getAll = <TDocument>(
  model: Model<TDocument>,
  modelName = "",
  excludedFilterFields: readonly string[] = [],
): RequestHandler =>
  asyncHandler(async (request, response) => {
    const apiFeatures = new ApiFeatures(
      model.find(requestFilter<TDocument>(request)),
      request.query as QueryParameters,
    )
      .filter(excludedFilterFields)
      .search(modelName)
      .limitFields()
      .sort();

    const docsCount = await model.countDocuments(
      apiFeatures.mongooseQuery.getFilter(),
    );
    apiFeatures.paginate(docsCount);

    const { mongooseQuery, paginationResult } = apiFeatures;
    const documents = await mongooseQuery;

    if (isProductsCollection(model)) {
      documents.forEach((document) => {
        setImageUrl(document);
      });
    }

    response.status(200).json({
      data: documents,
      paginationResult,
      results: docsCount,
    });
  });

// @desc    Delete all documents (use with caution)
export const deleteAll = <TDocument>(model: Model<TDocument>): RequestHandler =>
  asyncHandler(async (_request, response) => {
    await model.deleteMany();
    response.status(204).send();
  });
