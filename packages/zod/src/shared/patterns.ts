import { MONGO_OBJECT_ID_LENGTH } from "./constants";

export const httpImageUrlPattern =
  /^https?:\/\/.+\.(?:jpg|jpeg|png|gif|webp)$/i;

export const imageMimeTypePattern = /^image\//i;
export const mongoObjectIdPattern = new RegExp(
  `^[a-f\\d]{${MONGO_OBJECT_ID_LENGTH}}$`,
  "i",
);

export const productVariantSkuPattern = /^PROD-[A-Z0-9]{10}$/;
