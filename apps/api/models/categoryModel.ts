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
      maxlength: [32, "Too long category name"],
      minlength: [3, "Too short category name"],
      required: [true, "Category required"],
      trim: true,
      unique: [true, "Category must be unique"],
    },
    slug: {
      lowercase: true,
      type: String,
    },
  },
  { timestamps: true },
);

categorySchema.index({ name: 1 });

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
