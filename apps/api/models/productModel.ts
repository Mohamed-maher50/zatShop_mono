import type { HydratedDocument, Query } from "mongoose";

import mongoose, { Schema, Types } from "mongoose";

import { generateSku } from "../utils/generateSku.js";
import { getVariantConfigurationError } from "../utils/variantConfiguration.js";

type OptionDisplayType = "color" | "image" | "size" | "text";

interface ProductImage {
  alt?: string;
  id?: string;
  url: string;
}

interface ProductImageCover {
  id?: string;
  url: string;
}

interface ProductOption {
  name: string;
  type?: OptionDisplayType;
  values: string[];
}

export interface ProductVariant {
  attributes: Map<string, string>;
  images: ProductImage[];
  price: number;
  priceAfterDiscount: number;
  sku: string;
  sold?: number;
  stock: number;
}
export interface ProductEntity {
  TotalSold?: number;
  TotalStock?: number;
  brand?: Types.ObjectId;
  category: Types.ObjectId;
  description: string;
  imageCover: ProductImageCover;
  images: ProductImage[];
  isDeleted?: boolean;
  isFreeShipping?: boolean;
  options: ProductOption[];
  ratingsAverage?: number;
  ratingsQuantity?: number;
  slug: string;
  subcategory?: Types.ObjectId[];
  title: string;
  variants: ProductVariant[];
}

export type ProductDocument = HydratedDocument<ProductEntity>;
type ProductQuery = Query<unknown, ProductDocument>;

const VariantSchema = new mongoose.Schema<ProductVariant>(
  {
    sku: {
      required: [true, "validation.product.variant.sku.required"],
      trim: true,
      type: String,
      unique: true,
      uppercase: true,
    },
    attributes: {
      of: String,
      required: [true, "validation.product.variant.attributes.required"],
      type: Map,
    },
    price: {
      min: [0, "validation.product.variant.price.min"],
      required: [true, "validation.product.variant.price.required"],
      type: Number,
    },
    priceAfterDiscount: {
      min: [0, "validation.product.variant.priceAfterDiscount.min"],
      type: Number,
      validate: {
        message: "validation.product.variant.priceAfterDiscount.lessThanPrice",
        validator(value?: number): boolean {
          const validatorContext = this as unknown as Record<
            PropertyKey,
            unknown
          >;
          const { price } = validatorContext;

          return !value || typeof price !== "number" || value < price;
        },
      },
    },
    stock: {
      default: 0,
      min: [0, "validation.product.variant.stock.min"],
      required: [true, "validation.product.variant.stock.required"],
      type: Number,
    },
    images: [
      {
        url: {
          required: [true, "validation.product.variant.images.url.required"],
          trim: true,
          type: String,
        },
        id: String,
        alt: String,
      },
    ],
    sold: {
      default: 0,
      type: Number,
    },
  },
  { _id: false, timestamps: true },
);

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
    subcategory: [
      {
        ref: "SubCategory",
        type: Schema.ObjectId,
      },
    ],
    brand: {
      ref: "Brand",
      type: Schema.ObjectId,
    },
    ratingsAverage: {
      max: [5, "validation.product.ratingsAverage.max"],
      min: [1, "validation.product.ratingsAverage.min"],
      set: (value: number) => Math.round(value * 10) / 10,
      type: Number,
    },
    ratingsQuantity: {
      default: 0,
      type: Number,
    },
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
    options: [
      {
        name: {
          required: [true, "validation.product.options.name.required"],
          type: String,
        },
        type: {
          default: "text",
          enum: {
            values: ["color", "text", "image", "size"],
            message: "validation.product.options.type.invalid",
          },
          type: String,
        },
        values: {
          required: [true, "validation.product.options.values.required"],
          type: [String],
        },
      },
    ],
    variants: [VariantSchema],
    isFreeShipping: {
      default: false,
      type: Boolean,
    },
    isDeleted: {
      default: false,
      select: false,
      type: Boolean,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject: Record<string, unknown>) {
        delete returnedObject.isDeleted;
        return returnedObject;
      },
      virtuals: true,
    },
    toObject: { virtuals: true },
  },
);

// Virtual for total sold across all variants
productSchema.virtual("TotalSold").get(function (this: ProductDocument) {
  return (
    this.variants.reduce((total, variant) => total + (variant.sold || 0), 0) + 0
  );
});

productSchema.virtual("TotalStock").get(function (this: ProductDocument) {
  return (
    this.variants.reduce((total, variant) => total + (variant.stock || 0), 0) +
    0
  );
});

productSchema.pre("validate", function (this: ProductDocument) {
  this.variants.forEach((variant) => {
    if (!variant.sku) {
      variant.sku = `PROD-${generateSku()}`;
    }
  });

  const configurationError = getVariantConfigurationError(
    this.options,
    this.variants.map((variant) => Object.fromEntries(variant.attributes)),
  );
  if (configurationError) {
    this.invalidate("variants", configurationError);
  }
});

// Virtual populate: populate review on the product (review pointing to the product not the product pointing to the review) the parent (product) does not know about the child (review)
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
    if (!isInclusive || projection?.[model]) {
      this.populate(model);
    }
  });
});

productSchema.index({ description: "text", title: "text" });
productSchema.index({ category: 1, isActive: 1, ratingsAverage: -1 });

const ProductModel = mongoose.model<ProductEntity>("Product", productSchema);

export { ProductModel };
export default ProductModel;
