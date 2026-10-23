import type { Types } from "mongoose";

export interface SeedAddress {
  _id?: Types.ObjectId;
  address: string;
  apartment: string;
  city?: Types.ObjectId;
  fullName: string;
  governorate?: Types.ObjectId;
  isDefault: boolean;
  phone: string;
}

export interface SeedImage {
  alt: string;
  url: string;
}
