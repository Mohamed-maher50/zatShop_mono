"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import GeneralInfoTab from "./GeneralInfoTab";
import type { ProductFormValues } from "@repo/zod";
import { productFormSchema as productSchema } from "@repo/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Product } from "@/features/dashboard/types";
import { uploadToCloudinary } from "@/features/dashboard/lib/cloudinary";
import { toast } from "sonner";
import { useCreateProduct, useUpdateProduct } from "@/features/products";
import { useTranslations } from "next-intl";
// const simulateCloudinary = (file: File): Promise<CloudinaryUploadResult> => {
//   return new Promise((resolve) => {
//     setTimeout(() => {
//       resolve({
//         public_id: `mock_id_${Math.random().toString(36).substr(2, 9)}`,
//         secure_url: URL.createObjectURL(file), // 💡 Creates a real local link so the image displays!
//         format: file.type.split("/")[1] || "jpg",
//         width: 800,
//         height: 600,
//         created_at: new Date().toISOString(),
//         // Add "as CloudinaryUploadResult" if your type is strict
//       } as unknown as CloudinaryUploadResult);
//     }, 500); // 500ms delay to simulate network latency
//   });
// };
interface ProductDialogProps {
  product?: Product | null;
  children?: React.ReactNode;
  viewMode?: boolean;
}
export interface UploadedImage {
  url: string;
  id?: string;
  file?: File;
}

export function ProductDialog({
  product,
  children,
  viewMode = false,
}: ProductDialogProps) {
  const closeProductDialogRef = React.useRef<HTMLButtonElement>(null);
  const defaultProductImages = React.useMemo(
    () => product?.images.map((img) => ({ url: img.url })) || [],
    [product?.images],
  );
  const t = useTranslations("products.dialog");
  const [uploadedImagesUrl, setUploadedImagesUrl] =
    React.useState<UploadedImage[]>(defaultProductImages);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product?.title || "",
      description: product?.description || "",
      brand: product?.brand?._id || "",
      category: product?.category._id || "",
      subcategory: product?.subcategory?.map((e) => e._id) || [],
      price: product?.price ?? "0",
      priceAfterDiscount: product?.priceAfterDiscount,
      stock: product?.stock ?? "0",
      imageCover: product?.imageCover,
      images: [],
    },
    disabled: viewMode,
    mode: "onChange",
  });
  const handleDeleteImage = (index: number) =>
    setUploadedImagesUrl((prev) => prev.filter((_, i) => i !== index));

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const onSubmit = async (data: ProductFormValues) => {
    if (!data.imageCover?.url && uploadedImagesUrl[0]) {
      data.imageCover = {
        id: uploadedImagesUrl[0].id,
        url: uploadedImagesUrl[0].url,
      };
    }

    const uniqueUrls = Array.from(
      new Set([
        data.imageCover.url,
        ...uploadedImagesUrl.map((image) => image.url),
      ]),
    );

    // Map URLs to uploaded images
    const selectedImages = uniqueUrls.map(
      (url) =>
        uploadedImagesUrl.find((img) => img.url === url) as UploadedImage,
    );

    // Determine which images need uploading
    const imagesToUpload = product
      ? selectedImages.filter(
          (img) => !defaultProductImages.some((e) => e.url === img.url),
        )
      : selectedImages;

    const filesToUpload = imagesToUpload.map((img) => img.file as File);

    const uploadImagesToastId = toast.loading(t("uploadingImages"));

    try {
      // Upload new images
      const uploadedResults = await Promise.all(
        filesToUpload.map(uploadToCloudinary),
      );
      toast.dismiss(uploadImagesToastId);
      toast.success(t("imagesUploadedSuccess"));
      // Create URL mapping for uploaded images
      const uploadedUrlMap = new Map(
        imagesToUpload.map((img, i) => [img.url, uploadedResults[i]]),
      );

      // Update cover image
      const coverUploadResult = uploadedUrlMap.get(data.imageCover.url);
      if (coverUploadResult) {
        data.imageCover.url = coverUploadResult.secure_url;
        data.imageCover.id = coverUploadResult.public_id;
      }
      // Combine existing and newly uploaded images (no duplicates).
      const existingImages = product
        ? defaultProductImages.filter((img) => uniqueUrls.includes(img.url))
        : [];
      const newlyUploadedImages = uploadedResults.map((img) => ({
        id: img.public_id,
        url: img.secure_url,
        alt: "",
      }));
      const allImagesMap = new Map<
        string,
        { id?: string; url: string; alt?: string }
      >();

      existingImages.forEach((img) => allImagesMap.set(img.url, img));
      newlyUploadedImages.forEach((img) => allImagesMap.set(img.url, img));

      data.images = Array.from(allImagesMap.values());

      // Create or update product
      const request = product
        ? updateMutation.mutateAsync({ id: product._id, data })
        : createMutation.mutateAsync(data);
      toast.promise(request, {
        loading: t("creatingProduct"),
        success: () => {
          if (!product) {
            if (closeProductDialogRef.current)
              closeProductDialogRef.current?.click();
            form.reset({});
          }
          return t("productCreatedSuccess");
        },
        error: (err) => {
          return `${t("errorCreatingProduct")} ${err.message}`;
        },
      });
    } catch {
      toast.dismiss(uploadImagesToastId);
      return toast.error("validation images error");
    }
  };
  // const handleUploadingImages = async (
  //   e: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   const files = e.target.files;
  //   if (!files) return;
  //   const images = Object.values(files).map((file, id) => ({
  //     url: URL.createObjectURL(file),
  //     id,
  //     file: file,
  //   }));
  //   setUploadedImagesUrl((prev) => [...prev, ...images]);
  // };
  const handleUploadImagesChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // const urls = fileUrlConverter(e.target.files);
    if (!e.target.files) return;
    const imagesFiles = Object.values(e.target.files).map((file) => ({
      url: URL.createObjectURL(file),
      file,
    }));

    setUploadedImagesUrl((prev) => [...prev, ...imagesFiles]);
    if (!form.getValues("imageCover")?.url && imagesFiles[0]) {
      form.setValue("imageCover", { url: imagesFiles[0].url });
    }
  };

  return (
    <Dialog>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product
              ? viewMode
                ? product.title
                : t("editProduct")
              : t("addNewProduct")}
          </DialogTitle>
          <DialogDescription>
            {product
              ? viewMode
                ? product.title
                : t("updateDescription")
              : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
            className="mt-4"
          >
            <GeneralInfoTab
              viewModel={viewMode}
              handleUploadingImages={handleUploadImagesChange}
              images={uploadedImagesUrl}
              handleDeleteImage={handleDeleteImage}
              defaultSubcategories={product?.subcategory}
            />
            <div className="flex justify-end gap-3 pt-4 border-t">
              <DialogClose asChild>
                <Button
                  ref={closeProductDialogRef}
                  type="button"
                  variant="outline"
                >
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={viewMode || form.formState.disabled}
              >
                {t("submit")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
