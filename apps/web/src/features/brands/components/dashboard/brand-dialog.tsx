"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Image from "next/image";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  CloudinaryUploadResult,
  uploadToCloudinary,
} from "@/features/dashboard/lib/cloudinary";
import { Upload, Loader2 } from "lucide-react";
import type { BrandFormValues as brandFormValues } from "@repo/zod";
import { brandSchema } from "@repo/zod";
import { apiResponse, Brand } from "@/features/dashboard/types";
import { useCreateBrand, useUpdateBrand } from "@/features/brands";
import { AxiosError, AxiosResponse } from "axios";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface BrandDialogProps {
  children: React.ReactNode;
  brand?: Brand;
}

const defaultValues = {
  name: "",
  image: "",
};
export function BrandDialog({ brand, children }: BrandDialogProps) {
  const t = useTranslations("brands.dialog");
  const [uploading] = React.useState(false);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const [uploadFile, setUploadFile] = React.useState<File | null>(null);
  const [isUploadCompleted, setIsUploadCompleted] = React.useState(false);
  const form = useForm<brandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: brand || defaultValues,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    setIsUploadCompleted(false);
    form.setValue("image", URL.createObjectURL(file));
  };

  const mutation = useCreateBrand();
  const successStatus = ({ data }: AxiosResponse<apiResponse<Brand>>) => {
    closeRef.current?.click();
    if (!brand) form.reset({});
    return !brand
      ? `${t("addedSuccess")} ${data.data.name} ${t("successfully")}`
      : `${t("updatedSuccess")} ${data.data.name} ${t("successfully")}`;
  };
  const updateMutation = useUpdateBrand();
  const toastErrorStatus = (data: AxiosError) => {
    setIsUploadCompleted(true);
    return data.status === 400 ? t("nameAlreadyUsed") : t("errorOccurred");
  };
  const handleUploadImage = async (data: brandFormValues) => {
    if (isUploadCompleted || !uploadFile) return data;
    const request = uploadToCloudinary(uploadFile);
    const uploadResult: CloudinaryUploadResult = await new Promise((res) => {
      toast.promise(request, {
        error: t("errorDuringUpload"),
        loading: t("uploadingRunning"),
        success: (result) => {
          URL.revokeObjectURL(form.getValues("image"));
          res(result);
          setUploadFile(null);
          return t("successfullyUploading");
        },
      });
    });
    data.image = uploadResult.secure_url;
    return data;
  };
  const onSubmit = async (data: brandFormValues) => {
    const submitData = await handleUploadImage(data);
    const submitMutation = brand
      ? updateMutation.mutateAsync({
          data: submitData,
          id: brand._id,
        })
      : mutation.mutateAsync(submitData);
    toast.promise(submitMutation, {
      success: successStatus,
      loading: t("pleaseWait"),
      error: toastErrorStatus,
    });

    setIsUploadCompleted(false);
  };

  return (
    <Dialog>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{brand ? t("editBrand") : t("addNewBrand")}</DialogTitle>
          <DialogDescription>
            {brand ? t("updateDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Brand name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("brandName")}</FormLabel>
                  <Input {...field} placeholder={t("enterBrandName")} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("brandLogo")}</FormLabel>
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      asChild
                      className="w-full bg-transparent"
                    >
                      <label className="cursor-pointer">
                        {uploading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {t("uploading")}
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            {t("uploadLogo")}
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                      </label>
                    </Button>
                    {field.value && (
                      <div className="p-4 border border-border rounded-lg">
                        <p className="text-xs text-muted-foreground mb-2">
                          {t("preview")}
                        </p>
                        <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-muted border border-border flex items-center justify-center p-2">
                          <Image
                            src={field.value || "/placeholder.svg"}
                            alt="Brand logo"
                            fill
                            className="object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <FormDescription>
                    {t("uploadLogoDescription")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <DialogClose asChild>
                <Button ref={closeRef} type="button" variant="outline">
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? t("saving")
                  : brand
                    ? t("updateBrand")
                    : t("createBrand")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
