import type { HydratedDocument, Query } from "mongoose";

import mongoose, { Schema, Types } from "mongoose";

interface ProductImage {
  alt?: string;
  id?: string;
  url: string;
}

interface ProductImageCover {
  id?: string;
  url: string;
}

export interface ProductEntity {
  brand?: Types.ObjectId;
  category: Types.ObjectId;
  description: string;
  discountType?: "fixed" | "percentage";
  imageCover: ProductImageCover;
  images: ProductImage[];
  isDeleted?: boolean;
  isFreeShipping?: boolean;
  price: number;
  priceAfterDiscount?: number | null;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  sold?: number;
  slug: string;
  stock: number;
  subcategory?: Types.ObjectId[];
  title: string;
}

export type ProductDocument = HydratedDocument<ProductEntity>;
type ProductQuery = Query<unknown, ProductDocument>;

const productSchema = new mongoose.Schema<ProductEntity>(
  {
    title: {
      maxlength: [100, "validation.product.title.maxLength"],
      minlength: [3, "validation.product.title.minLength"],
      required: [true, "validation.product.title.required"],
      trim: true,
      type: String,
    },
    slug: {
      lowercase: true,
      required: [true, "validation.product.slug.required"],
      type: String,
      unique: true,
    },
    description: {
      maxlength: [2000, "validation.product.description.maxLength"],
      required: [true, "validation.product.description.required"],
      type: String,
    },
    imageCover: {
      required: [true, "validation.product.imageCover.required"],
      type: {
        url: {
          required: [true, "validation.product.imageCover.url.required"],
          type: String,
        },
        id: String,
      },
    },
    category: {
      ref: "Category",
      required: [true, "validation.product.category.required"],
      type: Schema.ObjectId,
    },
    subcategory: [{ ref: "SubCategory", type: Schema.ObjectId }],
    brand: { ref: "Brand", type: Schema.ObjectId },
    price: {
      min: [0, "validation.product.price.min"],
      required: [true, "validation.product.price.required"],
      type: Number,
    },
    discountType: { type: String, enum: ["fixed", "percentage"] },
    priceAfterDiscount: {
      min: [0, "validation.product.priceAfterDiscount.min"],
      type: Number,
      validate: {
        message: "validation.product.priceAfterDiscount.lessThanPrice",
        validator(value?: number | null): boolean {
          const { price } = this as unknown as { price?: number };
          return value == null || price === undefined || value < price;
        },
      },
    },
    stock: {
      default: 0,
      min: [0, "validation.product.stock.min"],
      required: [true, "validation.product.stock.required"],
      type: Number,
    },
    sold: { default: 0, type: Number },
    ratingsAverage: {
      max: [5, "validation.product.ratingsAverage.max"],
      min: [1, "validation.product.ratingsAverage.min"],
      set: (value: number) => Math.round(value * 10) / 10,
      type: Number,
    },
    ratingsQuantity: { default: 0, type: Number },
    images: [
      {
        url: {
          required: [true, "validation.product.images.url.required"],
          trim: true,
          type: String,
        },
        id: String,
        alt: String,
      },
    ],
    isFreeShipping: { default: false, type: Boolean },
    isDeleted: { default: false, select: false, type: Boolean },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject: Record<string, unknown>) {
        delete returnedObject.isDeleted;
        return returnedObject;
      },
    },
  },
);

productSchema.virtual("reviews", {
  foreignField: "product",
  localField: "_id",
  ref: "Review",
});

productSchema.pre(/^find/, function (this: ProductQuery) {
  const projection = this.projection() as Record<PropertyKey, unknown> | null;
  const isInclusive = this.selectedInclusively();
  const populatedModels = ["brand", "subcategory", "category"];

  populatedModels.forEach((model) => {
    if (!isInclusive || projection?.[model]) this.populate(model);
  });
});

productSchema.index({ description: "text", title: "text" });
productSchema.index({ category: 1, isActive: 1, ratingsAverage: -1 });

const ProductModel = mongoose.model<ProductEntity>("Product", productSchema);

export { ProductModel };
export default ProductModel;
