import { model, Schema } from "mongoose";
interface Contact {
  name: string;
  email: string;
  subject: "product" | "order" | "feedback" | "partnership" | "other";
  message: string;
  isDeleted: boolean;
  status: "open" | "closed";
}

const contactSchema = new Schema<Contact>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: {
      type: String,
      enum: ["product", "order", "feedback", "partnership", "other"],
      required: true,
    },
    message: { type: String, required: true, trim: true },
    isDeleted: { type: Boolean, default: false, select: false },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true },
);
export const ContactModel = model<Contact>("Contact", contactSchema);
