import { model, Schema, type InferSchemaType } from "mongoose";

export const GovernmentSchema = new Schema({
  name: {
    type: String,
    index: true,
    required: [true, "validation.government.name.required"],
    trim: true,
    unique: true,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  code: {
    type: String,
    required: false,
    default: undefined,
  },
  shappingPrice: {
    type: Number,
    required: true,
  },
});

GovernmentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { isActive: _isActive, ...rest } = ret;
    return rest;
  },
});
export type governmentType = InferSchemaType<typeof GovernmentSchema>;
export const GovernmentModel = model("Government", GovernmentSchema);
