import type { Query, QueryFilter } from "mongoose";

export interface PaginationResult {
  currentPage: number;
  limit: number;
  nextPage?: number;
  numberOfPages: number;
  prevPage?: number;
}

export type QueryParameters = Record<string, unknown>;

const firstParameterValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    return firstParameterValue(value[0]);
  }

  return typeof value === "string" ? value : undefined;
};

export class ApiFeatures<TDocument> {
  public mongooseQuery: Query<TDocument[], TDocument>;
  public paginationResult: PaginationResult = {
    currentPage: 1,
    limit: 50,
    numberOfPages: 0,
  };

  public constructor(
    mongooseQuery: Query<TDocument[], TDocument>,
    private readonly queryString: QueryParameters,
  ) {
    this.mongooseQuery = mongooseQuery;
  }

  public filter(excludedFilterFields: readonly string[] = []): this {
    const excludedFields = new Set([
      "fields",
      "keyword",
      "limit",
      "page",
      "sort",
      ...excludedFilterFields,
    ]);
    const queryObject = Object.fromEntries(
      Object.entries(this.queryString).filter(
        ([key]) => !excludedFields.has(key),
      ),
    );
    const queryString = JSON.stringify(queryObject).replace(
      /\b(gte|gt|lte|lt|in)\b/g,
      (match) => `$${match}`,
    );

    this.mongooseQuery = this.mongooseQuery.find(
      JSON.parse(queryString) as QueryFilter<TDocument>,
    );

    return this;
  }

  public limitFields(): this {
    const fields = firstParameterValue(this.queryString.fields);

    this.mongooseQuery = fields
      ? this.mongooseQuery.select(fields.split(",").join(" "))
      : this.mongooseQuery.select("-__v");

    return this;
  }

  public paginate(countDocuments: number): this {
    const page = Number(firstParameterValue(this.queryString.page)) || 1;
    const limit = Number(firstParameterValue(this.queryString.limit)) || 50;
    const skip = (page - 1) * limit;
    const endIndex = page * limit;

    this.mongooseQuery = this.mongooseQuery.skip(skip).limit(limit);
    this.paginationResult = {
      currentPage: page,
      limit,
      numberOfPages: Math.ceil(countDocuments / limit),
    };

    if (endIndex < countDocuments) {
      this.paginationResult.nextPage = page + 1;
    }

    if (skip > 0) {
      this.paginationResult.prevPage = page - 1;
    }

    return this;
  }

  public search(modelName: string): this {
    const keyword = firstParameterValue(this.queryString.keyword);

    if (!keyword) {
      return this;
    }

    let query: QueryFilter<TDocument>;

    if (modelName === "Products") {
      query = {
        $or: [
          { description: { $options: "i", $regex: keyword } },
          { title: { $options: "i", $regex: keyword } },
        ],
      } as QueryFilter<TDocument>;
    } else if (modelName === "Users") {
      query = {
        $or: [
          { email: { $options: "i", $regex: keyword } },
          { name: { $options: "i", $regex: keyword } },
        ],
      } as QueryFilter<TDocument>;
    } else {
      query = {
        name: { $options: "i", $regex: keyword },
      } as QueryFilter<TDocument>;
    }

    this.mongooseQuery = this.mongooseQuery.find(query);

    return this;
  }

  public sort(): this {
    const sort = firstParameterValue(this.queryString.sort);

    this.mongooseQuery = this.mongooseQuery.sort(
      sort ? sort.split(",").join(" ") : "-createdAt",
    );

    return this;
  }
}
