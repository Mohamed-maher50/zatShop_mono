import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(
  dateString: string,
  options?: Intl.DateTimeFormatOptions,
) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    minute: "2-digit",
    ...options,
  });
}

export function fileUrlConverter(files: FileList | null) {
  return files
    ? Object.values(files).map((file) => URL.createObjectURL(file))
    : [];
}
