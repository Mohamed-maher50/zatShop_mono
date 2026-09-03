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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import GeneralInfoTab from "./GeneralInfoTab";
import { productSchema } from "@/lib/zod/ProductsSchema";
import type { ProductFormValues } from "@/lib/zod/ProductsSchema";
import VariantsTab from "./variantsTab";
import { Form } from "../ui/form";
import { Button } from "../ui/button";
import { Product } from "@/types";
import { CloudinaryUploadResult, uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "sonner";
import {
  useCreateProduct,
  useUpdateProduct,
} from "@/features/products/mutations";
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
  const [activeTab, setActiveTab] = React.useState("general");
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
      options: product?.options || [{ name: "", values: [] }],
      variants: product?.variants || [],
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
    // Extract unique image URLs
    const uniqueUrls = Array.from(
      new Set([
        data.imageCover.url,
        ...data.variants.flatMap((v) => v.images?.map((img) => img.url) ?? []),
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
      // Update variant images
      data.variants.forEach((v) => {
        v.images?.forEach((img) => {
          const uploadResult = uploadedUrlMap.get(img.url);
          if (uploadResult) {
            img.url = uploadResult.secure_url;
            img.id = uploadResult.public_id;
          }
        });
      });

      // Combine existing and newly uploaded images (no duplicates)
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
  };
  const [isGeneralInfoValid, setIsGeneralInfoValid] = React.useState(false);
  const validateGeneralInfo = async () => {
    const isValid = await form.trigger(
      ["title", "description", "brand", "category"],
      { shouldFocus: true },
    );

    return isValid;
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
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="general">{t("generalInfo")}</TabsTrigger>
                <TabsTrigger
                  value="variants"
                  disabled={!product && !isGeneralInfoValid}
                >
                  {t("variants")}
                </TabsTrigger>
              </TabsList>
              <GeneralInfoTab
                viewModel={viewMode}
                handleUploadingImages={handleUploadImagesChange}
                images={uploadedImagesUrl}
                handleDeleteImage={handleDeleteImage}
                defaultSubcategories={product?.subcategory}
              />
              <VariantsTab
                viewMode={viewMode}
                uploadedImages={uploadedImagesUrl}
              />
              <div className="flex justify-end gap-3 pt-4 border-t">
                <DialogClose asChild>
                  <Button
                    ref={closeProductDialogRef}
                    type="button"
                    hidden={activeTab === "variants"}
                    variant="outline"
                  >
                    {t("cancel")}
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  hidden={activeTab === "variants"}
                  onClick={() => {
                    if (viewMode || product) {
                      setActiveTab("variants");
                      return;
                    }
                    validateGeneralInfo().then((isValid) => {
                      if (!isValid) {
                        toast.error(t("pleaseFillRequired"));
                      } else {
                        if (uploadedImagesUrl.length < 1) {
                          toast.error(t("pleaseUploadImage"));
                          return false;
                        }
                        setIsGeneralInfoValid(true);
                        setActiveTab("variants");
                      }
                    });
                  }}
                >
                  {t("nextVariants")}
                </Button>
              </div>
              <div
                hidden={activeTab === "general"}
                className="flex justify-end gap-3 pt-4 border-t"
              >
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("general")}
                >
                  {t("back")}
                </Button>
                <Button
                  type="submit"
                  //  disabled={mutation.isPending}
                  disabled={viewMode || form.formState.disabled}
                >
                  {/* {mutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {product ? "Updating..." : "Creating..."}
                      </>
                    ) : (
                      <>{product ? "Update Product" : "Create Product"}</>
                    )} */}
                  {t("submit")}
                </Button>
              </div>
            </Tabs>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
