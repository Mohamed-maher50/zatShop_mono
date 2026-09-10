import type { HydratedDocument, Model, Query, Types } from "mongoose";

import mongoose, { Schema } from "mongoose";

import { ProductModel } from "./productModel.js";

interface ReviewEntity {
  isDeleted?: boolean;
  product: Types.ObjectId;
  rating?: number;
  review: string;
  user: Types.ObjectId;
}

interface RatingAggregationResult {
  avgRating: number;
  nRatings: number;
}

interface ReviewModelStatic extends Model<ReviewEntity> {
  calcAverageRatingsAndQuantity(productId: Types.ObjectId): Promise<void>;
}

type ReviewDocument = HydratedDocument<ReviewEntity>;
type ReviewQuery = Query<unknown, ReviewDocument>;

const reviewSchema = new mongoose.Schema<ReviewEntity, ReviewModelStatic>(
  {
    review: {
      required: [true, "validation.review.review.required"],
      type: String,
    },
    rating: {
      max: [5, "validation.review.rating.max"],
      min: [1, "validation.review.rating.min"],
      type: Number,
    },
    // Parent reference
    user: {
      ref: "User",
      required: [true, "validation.review.user.required"],
      type: Schema.ObjectId,
    },
    product: {
      ref: "Product",
      required: [true, "validation.review.product.required"],
      type: Schema.ObjectId,
    },
    isDeleted: {
      default: false,
      select: false,
      type: Boolean,
    },
  },
  {
    timestamps: true,
  },
);

reviewSchema.pre(/^find/, function (this: ReviewQuery) {
  this.populate({
    path: "user",
    select: "name image",
  });
});

// Calculate average product ratings and quantity
reviewSchema.static(
  "calcAverageRatingsAndQuantity",
  async function (
    this: ReviewModelStatic,
    productId: Types.ObjectId,
  ): Promise<void> {
    const [result] = await this.aggregate<RatingAggregationResult>([
      {
        $match: { product: productId },
      }, // Stage 1 "get all reviews in specific product"
      {
        $group: {
          _id: "product",
          avgRating: { $avg: "$rating" },
          nRatings: { $sum: 1 },
        },
      }, // Stage 2
    ]);

    if (result) {
      await ProductModel.findByIdAndUpdate(productId, {
        ratingsAverage: result.avgRating,
        ratingsQuantity: result.nRatings,
      });
      return;
    }

    await ProductModel.findByIdAndUpdate(productId, {
      ratingsAverage: 0, // set default value
      ratingsQuantity: 0, // set default value
    });
  },
);

const reviewModelFromDocument = (document: ReviewDocument): ReviewModelStatic =>
  document.constructor as unknown as ReviewModelStatic;

reviewSchema.post("save", async function (this: ReviewDocument): Promise<void> {
  await reviewModelFromDocument(this).calcAverageRatingsAndQuantity(
    this.product,
  );
});

reviewSchema.post(
  /^remove$/,
  async function (this: ReviewDocument): Promise<void> {
    await reviewModelFromDocument(this).calcAverageRatingsAndQuantity(
      this.product,
    );
  },
);

const ReviewModel = mongoose.model<ReviewEntity, ReviewModelStatic>(
  "Review",
  reviewSchema,
);

export { ReviewModel };
export default ReviewModel;
