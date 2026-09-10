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
    name: {
      type: String,
      required: [true, "validation.contact.name.required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "validation.contact.email.required"],
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      enum: {
        values: ["product", "order", "feedback", "partnership", "other"],
        message: "validation.contact.subject.invalid",
      },
      required: [true, "validation.contact.subject.required"],
    },
    message: {
      type: String,
      required: [true, "validation.contact.message.required"],
      trim: true,
    },
    isDeleted: { type: Boolean, default: false, select: false },
    status: {
      type: String,
      enum: {
        values: ["open", "closed"],
        message: "validation.contact.status.invalid",
      },
      default: "open",
    },
  },
  { timestamps: true },
);
export const ContactModel = model<Contact>("Contact", contactSchema);
