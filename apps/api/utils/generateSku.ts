import { customAlphabet } from "nanoid";

const SKU_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SKU_LENGTH = 10;

export const generateSku = customAlphabet(SKU_ALPHABET, SKU_LENGTH);
