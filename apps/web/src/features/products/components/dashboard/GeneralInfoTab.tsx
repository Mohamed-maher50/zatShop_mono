import { Loader2, SearchX, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Subcategory } from "@/features/dashboard/types";

import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import React, { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import type { ProductFormValues } from "@repo/zod";
import { useCategoriesQuery } from "@/features/categories";
import { useBrandsQuery } from "@/features/brands";
import { UploadedImage } from "./product-dialog";
import ComboBox from "@/components/ui/combobox";
import { useDebounceValue } from "usehooks-ts";
import { useQueryClient } from "@tanstack/react-query";
import { fetchSubcategories } from "@/features/subcategories";
import MultipleSelector from "@/components/ui/multiple-selector";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "next-intl";
import UploaderImages from "@/features/products/components/UploaderImages";
interface GeneralInfoTabProps {
  handleUploadingImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDeleteImage: (index: number) => void;
  images: UploadedImage[];
  viewModel: boolean;
  defaultSubcategories?: Subcategory[];
}
const GeneralInfoTab = ({
  handleUploadingImages,
  handleDeleteImage,
  defaultSubcategories,
  images,
}: GeneralInfoTabProps) => {
  const t = useTranslations("products.dialog");
  const form = useFormContext<ProductFormValues>();

  const selectedCategory = form.watch("category");

  // Categories ComboBox
  const [categoryValue, setCategoryQuery] = useState("");
  const [debouncedCategorySearch] = useDebounceValue(
    categoryValue ? `?keyword=${categoryValue}` : "",
    500,
  );
  const defaultSubcategoriesOptions = useMemo(() => {
    if (!defaultSubcategories) return [];
    return defaultSubcategories.map((sub) => ({
      label: sub.name,
      value: sub._id,
    }));
  }, [defaultSubcategories]);
  const [defaultCategoriesOptions, setDefaultSubcategoriesOptions] = useState(
    defaultSubcategoriesOptions,
  );

  const { data: categories } = useCategoriesQuery(debouncedCategorySearch);

  const queryClient = useQueryClient();

  // Brands ComboBox
  const [brandValue, setBrandQuery] = useState("");
  const [debouncedBrandSearch] = useDebounceValue(
    brandValue ? `?keyword=${brandValue}` : "",
    500,
  );
  const { data: brands, isFetching: isBrandsFetching } =
    useBrandsQuery(debouncedBrandSearch);
  return (
    <div className="space-y-4 mt-4">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("productTitle")}</FormLabel>
            <Input {...field} placeholder={t("enterProductTitle")} />
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("price")}</FormLabel>
              <Input {...field} min="0" step="0.01" type="number" />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="priceAfterDiscount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("priceAfterDiscount")}</FormLabel>
              <Input {...field} min="0" step="0.01" type="number" />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="stock"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("stock")}</FormLabel>
              <Input {...field} min="0" step="1" type="number" />
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("description")}</FormLabel>
            <Textarea
              {...field}
              placeholder={t("enterProductDescription")}
              rows={3}
            />
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="brand"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("brands")}</FormLabel>
              <ComboBox
                inputValue={brandValue}
                searchFn={setBrandQuery}
                isLoading={isBrandsFetching}
                disabled={field.disabled}
                renderText={(brand) => {
                  const selectedOption = brands?.data.find(
                    (option) => option._id === brand,
                  );
                  return typeof brand === "string"
                    ? (selectedOption?.name ?? brand)
                    : brand.name;
                }}
                onChange={(b) => field.onChange(b._id)}
                valueKey="_id"
                size={10}
                title="brand"
                value={field.value}
                options={brands?.data || []}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("categories")}</FormLabel>
              <ComboBox
                disabled={field.disabled}
                inputValue={categoryValue}
                searchFn={setCategoryQuery}
                isLoading={isBrandsFetching}
                renderText={(categoryId) => {
                  const selectedOption = categories?.data.find(
                    (option) => option._id === categoryId,
                  );
                  return typeof categoryId === "string"
                    ? (selectedOption?.name ?? categoryId)
                    : categoryId.name;
                }}
                onChange={(b) => field.onChange(b._id)}
                valueKey="_id"
                size={10}
                title="categories"
                value={field.value}
                options={categories?.data || []}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="subcategory"
        render={({ field }) => {
          return (
            <FormItem hidden={!selectedCategory}>
              <FormLabel>{t("subcategories")}</FormLabel>
              <MultipleSelector
                disabled={field.disabled}
                onSearch={async (value) => {
                  const subcategoriesQuery = selectedCategory
                    ? `?category=${selectedCategory}&`
                    : "?";
                  const subcategories = await queryClient.fetchQuery({
                    queryKey: ["subcategories", value],
                    queryFn: () =>
                      fetchSubcategories(
                        `${subcategoriesQuery}keyword=${value}`,
                      ),
                  });

                  return subcategories.data.data.map((s) => ({
                    value: s._id,
                    label: s.name,
                  }));
                }}
                value={defaultCategoriesOptions}
                onChange={(options) => {
                  const ids = options.map((o) => o.value);
                  setDefaultSubcategoriesOptions(options);
                  field.onChange(ids);
                }}
                placeholder={t("tryingToSearch")}
                loadingIndicator={<Spinner className="mx-auto my-5" />}
                emptyIndicator={
                  <p className="w-full flex items-center justify-center gap-2 text-xs text-center leading-10 text-muted-foreground">
                    {t("noResult")} <SearchX />
                  </p>
                }
              />
              <FormDescription>{t("selectSubcategories")}</FormDescription>
              <FormMessage />
            </FormItem>
          );
        }}
      />
      <UploaderImages
        onDelete={handleDeleteImage}
        images={images}
        disabled={form.formState.disabled}
        onChange={handleUploadingImages}
      />
      {/* <div hidden={form.formState.disabled} className="space-y-3 pt-4 border-t">
        <div>
          <h3 className="text-sm font-medium">{t("productImages")}</h3>
          <p className="text-xs text-muted-foreground">
            {t("uploadAllImages")}
          </p>
        </div>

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
                {t("uploadImages")} ({images?.length})
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUploadingImages}
            />
          </label>
        </Button>

        {!!images?.length && (
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square rounded-md overflow-hidden border border-border">
                  <Image
                    src={image.url || "/placeholder.svg"}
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
                  className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDeleteImage(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div> */}
    </div>
  );
};

export default GeneralInfoTab;
