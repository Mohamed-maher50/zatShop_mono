import { v4 as uuidv4 } from "uuid";

interface ImageFilenameOptions {
  name: string;
  suffix: string | number;
  timestamp: number;
}

export const createImageFilename = ({
  name,
  suffix,
  timestamp,
}: ImageFilenameOptions): string => {
  return `${name}-${uuidv4()}-${timestamp}-${suffix}.jpeg`;
};
