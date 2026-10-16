import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { UploadedImage } from "./product-dialog";

export type ImageItem = {
  url?: string;
};

type SelectableImageItemProps = {
  image: string;
  index: number;
  isSelected?: boolean;
  onClick?: (image: string, isSelected: boolean, index: number) => void;
};

export function SelectableImageItem({
  image,
  index,
  isSelected = false,
  onClick,
}: SelectableImageItemProps) {
  return (
    <div
      className="relative group cursor-pointer"
      onClick={() => onClick?.(image, isSelected, index)}
    >
      <div
        className={`aspect-square rounded-md overflow-hidden border-2 transition-all ${
          isSelected
            ? "border-primary ring-2 ring-primary/20"
            : "border-border hover:border-primary/50"
        }`}
      >
        <Image
          src={image || "/placeholder.svg"}
          alt={`Image ${index + 1}`}
          width={80}
          height={80}
          className="w-full h-full object-cover"
        />
      </div>

      {isSelected && (
        <div className="absolute inset-0 bg-primary/20 rounded-md flex items-center justify-center">
          <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
            ✓
          </div>
        </div>
      )}
    </div>
  );
}

interface SelectImagesBoxProps<T> {
  images: (T | string)[];
  select: (image: T | string, idx: number) => boolean;
  onClick?: (image: T, isSelected: boolean, idx: number) => void;
  getURL?: (images: T) => string;
}

// interface onClickPropsType {
//   get
// }
const SelectImagesBox = <T,>({
  images,
  onClick,
  getURL,
  select,
}: SelectImagesBoxProps<T>) => {
  const t = useTranslations("products.dialog");
  return (
    <div>
      {images.length > 0 ? (
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2 p-3 border border-border rounded-md bg-muted/20">
          {images.map((image, imgIndex) => {
            const isSelected = getURL
              ? select(image as T, imgIndex)
              : select(image as string, imgIndex);
            const url = getURL ? getURL(image as T) : (image as string);
            return (
              <SelectableImageItem
                image={url}
                index={imgIndex}
                key={imgIndex}
                onClick={() =>
                  onClick && onClick(image as T, isSelected, imgIndex)
                }
                isSelected={isSelected}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center p-6 border border-dashed border-border rounded-md">
          <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
          <p className="text-xs text-muted-foreground">{t("goBackToUpload")}</p>
        </div>
      )}
    </div>
  );
};

export default SelectImagesBox;
