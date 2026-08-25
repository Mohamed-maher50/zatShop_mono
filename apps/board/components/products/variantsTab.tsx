import { Button } from "../ui/button";
import { Plus, RefreshCcw, Trash2, X } from "lucide-react";
import { TabsContent } from "../ui/tabs";
import { Input } from "../ui/input";
import { useFieldArray, useFormContext } from "react-hook-form";
import {
  Option,
  ProductFormValues,
  ProductVariants,
} from "@/lib/zod/ProductsSchema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import SelectImagesBox from "./SelectImagesBox";
import { useTranslations } from "next-intl";
import Image from "next/image";
import {
  TagsInput,
  TagsInputClear,
  TagsInputInput,
  TagsInputList,
} from "../ui/tags-input";
import { TagsInputItem, TagsInputLabel } from "@diceui/tags-input";
import { UploadedImage } from "./product-dialog";
const defaultOption = { name: "", values: [] };
// Constants
const DEFAULT_OPTION: Option = { name: "", values: [] } as const;
const DEFAULT_VARIANT: ProductVariants = {
  attributes: {},
  price: "0",
  stock: "0",
  images: [],
};
const defaultVariant: ProductVariants = {
  attributes: {},
  price: "0",
  stock: "0",
  images: [],
};
interface VariantsTabProps {
  uploadedImages: UploadedImage[];
  viewMode: boolean;
}
const VariantsTab = ({ uploadedImages }: VariantsTabProps) => {
  const t = useTranslations("products.dialog");
  const form = useFormContext<ProductFormValues>();
  const { append: appendOption } = useFieldArray({
    control: form.control,
    name: "options",
  });
  const {
    fields: variantsFields,
    append: appendVariant,
    remove: removeVariant,
    update: updateVariant,
  } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const options = form.watch("options");

  const selectVariantImage = ({
    variantIndex,
    imageUrl,
    isSelected,
  }: {
    variantIndex: number;
    imageIndex: number;
    imageUrl: string;
    isSelected: boolean;
  }) => {
    const currentVariant = form.getValues(`variants.${variantIndex}`);
    let updatedImages = currentVariant.images || [];
    if (isSelected)
      updatedImages = updatedImages.filter((img) => img.url !== imageUrl);
    else {
      updatedImages.push({
        url: imageUrl,
        id: imageUrl.toString(),
      });
    }
    updateVariant(variantIndex, {
      ...currentVariant,
      images: updatedImages,
    });
  };

  const handleAddOption = async () => {
    const isValid = await form.trigger("options");
    if (isValid) {
      appendOption(DEFAULT_OPTION);
    }
  };

  const handleAddVariant = async () => {
    const isValid = await form.trigger("options");
    if (isValid) {
      appendVariant(DEFAULT_VARIANT);
    }
  };
  return (
    <TabsContent value="variants" className="space-y-4 mt-4">
      {/* Image Cover Section */}
      <ImageCoverField
        isDisabled={form.formState.disabled}
        uploadedImages={uploadedImages}
      />
      {/* Product Options Section */}
      <ProductOptionsSection
        isDisabled={form.formState.disabled}
        optionFields={options}
        onAddOption={handleAddOption}
      />
      {/* Variants List */}
      <div className="space-y-3">
        <VariantsHeader
          count={variantsFields.length}
          isDisabled={form.formState.disabled}
          onAddVariant={handleAddVariant}
        />

        {variantsFields.length === 0 ? (
          <EmptyVariantsPlaceholder />
        ) : (
          <div className="space-y-4">
            {variantsFields.map((variant, variantIndex) => (
              <div
                key={variant.id}
                className="p-4 border border-border rounded-lg space-y-4 bg-card"
              >
                <div className="flex items-start justify-between">
                  <div className="font-medium text-sm">
                    {t("variantNumber")} {variantIndex + 1}
                  </div>
                  <Button
                    type="button"
                    hidden={form.formState.disabled}
                    variant="ghost"
                    size="sm"
                    disabled={variantIndex == 0}
                    onClick={() => removeVariant(variantIndex)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <div className="py-2">
                  <FormLabel>{t("attributes")}</FormLabel>
                  <FormDescription>{t("selectAtLeastOne")}</FormDescription>
                  {/* Option Selectors */}
                  {options.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-2 mt-2 gap-3">
                      {options.map((option) => {
                        return (
                          <VariantsOptionsFields
                            option={option}
                            variantIndex={variantIndex}
                            key={option.name}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
                {/* Price and Stock */}
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name={`variants.${variantIndex}.price`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("price")}</FormLabel>
                        <Input
                          type="number"
                          {...field}
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          className="h-9"
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`variants.${variantIndex}.stock`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("stock")}</FormLabel>
                        <Input
                          type="number"
                          {...field}
                          min="0"
                          placeholder="0"
                          className="h-9"
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div hidden={form.formState.disabled} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-muted-foreground">
                      {t("selectImages")} ({variant.images?.length}{" "}
                      {t("selected")})
                    </label>
                    {uploadedImages.length === 0 && (
                      <p className="text-xs text-amber-600">
                        {t("uploadImagesFirst")}
                      </p>
                    )}
                  </div>
                  <SelectImagesBox
                    images={uploadedImages}
                    getURL={(image) => image.url}
                    onClick={(e, isSelected, imgIndex) => {
                      selectVariantImage({
                        variantIndex,
                        imageIndex: imgIndex,
                        imageUrl: e.url,
                        isSelected: isSelected,
                      });
                    }}
                    select={(selectImage) => {
                      const isSelected = variant?.images?.findIndex(
                        (img) => img.url === (selectImage as UploadedImage).url
                      );
                      return Number(isSelected) > -1;
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

const ProductOptionsSection = ({
  optionFields,
  isDisabled,
  onAddOption,
}: {
  optionFields: Option[];
  isDisabled: boolean;
  onAddOption: () => void;
}) => {
  const t = useTranslations("products.dialog");

  return (
    <div className="space-y-3 p-4 border border-border rounded-lg bg-muted/30">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">{t("productOptions")}</h3>
          <p className="text-xs text-muted-foreground">{t("defineOptions")}</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          hidden={isDisabled}
          onClick={onAddOption}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("addOption")}
        </Button>
      </div>

      {optionFields.length === 0 ? (
        <div className="text-center p-4 border border-dashed border-border rounded-md">
          <p className="text-xs text-muted-foreground">{t("noOptionsYet")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {optionFields.map((_, index) => (
            <div
              key={index}
              className="p-3 border border-border rounded-md space-y-2 bg-background"
            >
              <OptionsField index={index} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
const VariantsHeader = ({
  count,
  isDisabled,
  onAddVariant,
}: {
  count: number;
  isDisabled: boolean;
  onAddVariant: () => void;
}) => {
  const t = useTranslations("products.dialog");

  return (
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-semibold">
        {t("productVariants")} ({count})
      </h3>
      <Button
        type="button"
        hidden={isDisabled}
        size="sm"
        onClick={onAddVariant}
      >
        <Plus className="h-4 w-4 mr-2" />
        {t("addVariant")}
      </Button>
    </div>
  );
};

const EmptyVariantsPlaceholder = () => {
  const t = useTranslations("products.dialog");

  return (
    <div className="text-center p-8 border border-dashed border-border rounded-lg">
      <p className="text-sm text-muted-foreground">{t("noVariantsYet")}</p>
    </div>
  );
};

const ImageCoverField = ({
  uploadedImages,
  isDisabled,
}: {
  uploadedImages: UploadedImage[];
  isDisabled: boolean;
}) => {
  const t = useTranslations("products.dialog");
  const form = useFormContext<ProductFormValues>();

  return (
    <FormField
      name="imageCover"
      control={form.control}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("imageCover")}</FormLabel>
          {isDisabled ? (
            <Image
              src={field.value.url}
              width={450}
              height={150}
              alt="product cover image"
              className="bg-cover object-cover shadow h-36 opacity-95 rounded-sm"
            />
          ) : (
            <SelectImagesBox
              images={uploadedImages}
              select={(imageUrl) =>
                field.value?.url === (imageUrl as UploadedImage).url.toString()
              }
              onClick={(image, _, idx) => {
                field.onChange({
                  url: image.url,
                  id: idx.toString(),
                });
              }}
              getURL={(image) => image.url}
            />
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

const OptionsField = ({ index }: { index: number }) => {
  const form = useFormContext();
  const t = useTranslations("products.dialog");
  const { remove } = useFieldArray({
    control: form.control,
    name: "options",
  });
  return (
    <div className="grid  gap-2">
      <FormField
        control={form.control}
        name={`options.${index}.name`}
        render={({ field }) => (
          <FormItem className="grow ">
            <FormLabel>{t("optionName")}</FormLabel>
            <div className="flex gap-2">
              <Input {...field} placeholder={t("enterOptionName")} />

              <Button
                type="button"
                variant="ghost"
                hidden={form.formState.disabled}
                size="icon"
                disabled={index == 0}
                onClick={remove.bind(null, index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`options.${index}.values`}
        render={({ field }) => {
          return (
            <FormItem className="grow ">
              <TagsInput
                value={field.value}
                onValueChange={field.onChange}
                editable={field.disabled}
                disabled={field.disabled}
                addOnPaste
              >
                <TagsInputLabel>values</TagsInputLabel>
                <TagsInputList>
                  {field.value.map((option: string) => (
                    <TagsInputItem key={option} value={option}>
                      {option}
                    </TagsInputItem>
                  ))}
                  <TagsInputInput placeholder="Add options values..." />
                </TagsInputList>
                <TagsInputClear asChild>
                  <Button variant="outline" hidden={field.disabled}>
                    <RefreshCcw className="h-4 w-4" />
                    Clear
                  </Button>
                </TagsInputClear>
              </TagsInput>
              <FormMessage />
            </FormItem>
          );
        }}
      />
    </div>
  );
};
const VariantsOptionsFields = ({
  variantIndex,
  option,
}: {
  variantIndex: number;
  option: { name: string; values: string[] };
}) => {
  const form = useFormContext();
  const t = useTranslations("products.dialog");
  const { update: updateVariant } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const onVariantOptionChange = (v: string) => {
    const variant = form.getValues(`variants.${variantIndex}`);
    updateVariant(variantIndex, {
      ...variant,
      attributes: {
        [option.name]: v,
      },
    });
  };
  return (
    <FormField
      control={form.control}
      name={`variants.${variantIndex}.attributes.${option.name}`}
      render={({ field }) => {
        return (
          <FormItem className="grow " key={option.name}>
            <FormLabel>{option.name}</FormLabel>
            <Select {...field} onValueChange={onVariantOptionChange}>
              <SelectTrigger className="h-9 w-full ">
                <SelectValue
                  className="grow w-full"
                  placeholder={`${t("selectAttribute")} ${option.name}`}
                />
              </SelectTrigger>
              <SelectContent>
                {option.values.map((value) => {
                  if (value.length === 0) return null;
                  return (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </FormItem>
        );
      }}
    />
  );
};
export default VariantsTab;
