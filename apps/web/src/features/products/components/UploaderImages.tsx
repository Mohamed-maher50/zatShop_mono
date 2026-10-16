import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChangeEvent } from "react";
import type { UploadedImage } from "./dashboard/product-dialog";

interface UploaderImagesProps {
  images: Array<UploadedImage>;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onDelete: (index: number) => void;
  disabled?: boolean;
  isUploading?: boolean;
  withURLs?: boolean;
}
const UploaderImages = ({
  onChange,
  images,
  onDelete,
  disabled = false,

  isUploading = false,
}: UploaderImagesProps) => {
  const t = useTranslations("products.dialog");

  return (
    <div className="space-y-3 pt-4 border-t">
      <div>
        <h3 className="text-sm font-medium">{t("productImages")}</h3>
        <p className="text-xs text-muted-foreground">{t("uploadAllImages")}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        asChild
        className="w-full bg-transparent"
      >
        <label className="cursor-pointer">
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {t("uploading")}
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              {t("uploadImages")} ({images.length})
            </>
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={disabled}
            className="hidden"
            onChange={onChange}
          />
        </label>
      </Button>

      <div
        hidden={!images.length}
        className="grid grid-cols-4 md:grid-cols-6 gap-2"
      >
        {images.map((url, index) => (
          <div key={index} className="relative group">
            {/* <span className="absolute box-content bg-secondary text-xs rounded-full text-secondary-foreground  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Check size={14} className="p-1 box-content" />
            </span> */}
            <div className="aspect-square rounded-md overflow-hidden border border-border">
              <Image
                src={url.url || "/placeholder.svg"}
                alt={`Product image ${index + 1}`}
                width={100}
                height={100}
                className="w-full h-full object-cover"
              />
            </div>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              disabled={disabled}
              className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={disabled ? undefined : onDelete.bind(null, index)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UploaderImages;
