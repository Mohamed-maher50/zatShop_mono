import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      minlength: [2, "validation.subCategory.name.minLength"],
      maxlength: [32, "validation.subCategory.name.maxLength"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    category: {
      type: mongoose.Schema.ObjectId,
      ref: "Category",
      required: [true, "validation.subCategory.category.required"],
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },

  { timestamps: true },
);
export default mongoose.model("SubCategory", subCategorySchema);
