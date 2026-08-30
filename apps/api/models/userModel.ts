import mongoose, { Document, Model, Schema, Types } from "mongoose";
import bcrypt from "bcryptjs";

export interface Address {
  id?: Types.ObjectId;
  _id?: Types.ObjectId;
  address?: string;
  phone: string;
  city: string;
  governorate: string;
  apartment?: string;
  firstName: string;
  lastName: string;
}

export interface UserDocument extends Document {
  name: string;
  slug?: string;
  email: string;
  phone?: string;
  image?: string;
  profileImg?: string;
  password?: string;
  passwordChangedAt?: Date;
  passwordResetCode?: string;
  passwordResetExpires?: Date;
  resetCodeVerified?: boolean;
  role: "user" | "manager" | "admin";
  isDeleted: boolean;
  wishlist?: Types.ObjectId[];
  addresses?: Types.DocumentArray<Address>;
  points_balance: number;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "Please set your name"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "Please set your email"],
      unique: true,
      lowercase: true,
    },
    phone: String,
    image: String,
    password: {
      type: String,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      select: false,
    },
    passwordResetCode: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    resetCodeVerified: {
      type: Boolean,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "manager", "admin"],
      default: "user",
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
      select: false,
    },
    wishlist: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    addresses: [
      {
        id: { type: Schema.Types.ObjectId },
        address: String,
        phone: { type: String, required: true },
        city: { type: String, required: true },
        governorate: { type: String, required: true },
        apartment: String,
        firstName: {
          type: String,
          required: true,
        },
        lastName: {
          type: String,
          required: true,
        },
      },
    ],
    points_balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Document Middleware that automatically run before save user document
userSchema.pre("save", async function (this: UserDocument) {
  // Initialize isDeleted to false if not provided
  // undefined != false when you don't provide it
  if (this.isNew) this.isDeleted = false;
  // Only run this function if password was actually modified
  if (!this.isModified("password")) return;
  // Hash the password with the cost 12
  this.password = await bcrypt.hash(this.password as string, 12);
});

const User: Model<UserDocument> = mongoose.model<UserDocument>(
  "User",
  userSchema,
);

export default User;
