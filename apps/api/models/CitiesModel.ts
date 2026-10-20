import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const CitySchema = new Schema({
  government_id: {
    type: Types.ObjectId,
    ref: "Government",
    required: [true, "validation.city.government.required"],
  },
  name: {
    type: String,
    trim: true,
    required: [true, "validation.city.name.required"],
    unique: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
});
CitySchema.pre(["find", "findOne"], function () {
  this.populate("government_id");
});

// Populate after creating or saving
CitySchema.post("save", async function (doc) {
  await doc.populate("government_id");
});
export type CityType = InferSchemaType<typeof CitySchema>;
export const CityModel = model("City", CitySchema);
