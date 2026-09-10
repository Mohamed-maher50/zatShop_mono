import type { HydratedDocument } from "mongoose";

import mongoose from "mongoose";

export interface Category {
  image?: string;
  name: string;
  slug?: string;
}

type CategoryDocument = HydratedDocument<Category>;

const categorySchema = new mongoose.Schema<Category>(
  {
    image: String,
    name: {
      type: String,
      maxlength: [32, "validation.category.name.maxLength"],
      minlength: [3, "validation.category.name.minLength"],
      required: [true, "validation.category.name.required"],
      trim: true,
      unique: true,
    },
    slug: {
      lowercase: true,
      type: String,
    },
  },
  { timestamps: true },
);

const setImageUrl = (document: CategoryDocument): void => {
  if (document.image) {
    return;
  }
};

categorySchema.post("init", (document) => {
  setImageUrl(document);
});

categorySchema.post("save", (document) => {
  setImageUrl(document);
});

const CategoryModel = mongoose.model<Category>("Category", categorySchema);

export { CategoryModel };
export default CategoryModel;
