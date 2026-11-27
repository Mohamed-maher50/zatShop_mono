import bcrypt from "bcryptjs";
import mongoose, { Schema } from "mongoose";
export const AddressSchema = new Schema({
  city: { type: Schema.Types.ObjectId, ref: "City" },
  governorate: { type: Schema.Types.ObjectId, ref: "Government" },
  apartment: String,
  phone: { type: String, required: true },
  address: { type: String, required: true },
  fullName: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "validation.user.name.required"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "validation.user.email.required"],
      unique: true,
      lowercase: true,
    },
    phone: String,
    image: String,
    // Existing accounts keep their current access; public signup opts in.
    emailVerificationRequired: { type: Boolean, default: false },
    emailVerifiedAt: Date,
    emailVerificationCode: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    googleSub: {
      type: String,
      select: false,
      unique: true,
      sparse: true,
    },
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
    role: {
      type: String,
      enum: {
        values: ["user", "manager", "admin"],
        message: "validation.user.role.invalid",
      },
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
    addresses: [AddressSchema],
    points_balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

userSchema.set("toJSON", {
  transform(_document, returnedObject) {
    delete returnedObject.password;
    delete returnedObject.passwordChangedAt;
    delete returnedObject.passwordResetCode;
    delete returnedObject.passwordResetExpires;
    delete returnedObject.emailVerificationCode;
    delete returnedObject.emailVerificationExpires;
    delete returnedObject.googleSub;
    Reflect.deleteProperty(returnedObject, "isDeleted");
    return returnedObject;
  },
});

// Document Middleware that automatically run before save user document
userSchema.pre("save", async function (this) {
  // Initialize isDeleted to false if not provided
  // undefined != false when you don't provide it
  if (this.isNew) this.isDeleted = false;
  // Only run this function if password was actually modified
  if (!this.isModified("password")) return;
  // Hash the password with the cost 12
  this.password = await bcrypt.hash(this.password as string, 12);
});

const User = mongoose.model("User", userSchema);

export default User;
