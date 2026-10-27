import mongoose from "mongoose";

const brandSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      auto: true,
      cast: "validation.invalidValue",
    },
    name: {
      type: String,
      trim: true,
      minlength: [3, "validation.brand.name.minLength"],
      maxlength: [32, "validation.brand.name.maxLength"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    image: String,
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  { timestamps: true },
);

/* Indexes :  to improve read performance from databases.
when we will use Indexes ? when we will query field more, but when we have collection with
high read-write ratio don't create Indexes for fields in this collection, because it will take
more resources. this size of Indexes is bigger than the size of collection itself
 */
// (Single Field Index) => we sorting the price index asc , -1 desc
// tourSchema.index({ price: 1 });
// (Compound Field Index) => multi Index

// const setImageUrl = (doc) => {
//   if (doc.image) {
//     //
//     const imageUrl = `${process.env.BASE_URL}/brands/${doc.image}`;
//     doc.image = imageUrl;
//   }
// };

// brandSchema.post("init", (doc) => {
//   setImageUrl(doc);
// });

// brandSchema.post("save", (doc) => {
//   setImageUrl(doc);
// });

const Brand = mongoose.model("Brand", brandSchema);
export default Brand;
