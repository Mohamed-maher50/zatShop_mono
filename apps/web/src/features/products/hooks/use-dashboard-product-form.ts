"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import {
  dashboardProductSchema,
  type DashboardProductInput,
} from "../schemas/dashboard-product.schema";

type Product = components["schemas"]["Product"];

function formValues(product?: Product): DashboardProductInput {
  return {
    title: product?.title ?? "",
    description: product?.description ?? "",
    category: product?.category._id ?? "",
    brand:
      typeof product?.brand === "string"
        ? product.brand
        : (product?.brand?._id ?? ""),
    price: product?.price ?? 0,
    discountType: product?.discountType ?? "fixed",
    discountValue:
      product?.priceAfterDiscount != null
        ? String(
            Number((product.discountType === "percentage" ? ((product.price - product.priceAfterDiscount) / product.price) * 100 : product.price - product.priceAfterDiscount).toFixed(2)),
          )
        : "",
    stock: product?.stock ?? 0,
    isFreeShipping: product?.isFreeShipping ?? false,
    imageCover: undefined,
    existingImages: product?.images ?? [],
    images: [],
  };
}

export function useDashboardProductForm(product?: Product) {
  const t = useTranslations("products.form");
  const router = useRouter();
  const queryClient = useQueryClient();
  const categories = apiQuery.useQuery("get", "/categories", {
    params: { query: { page: 1, limit: 100 } },
  });
  const brands = apiQuery.useQuery("get", "/brands", {
    params: { query: { page: 1, limit: 100 } },
  });
  const uploadImages = apiQuery.useMutation("post", "/products/images");
  const createProduct = apiQuery.useMutation("post", "/products");
  const updateProduct = apiQuery.useMutation("put", "/products/{id}");
  const form = useForm<DashboardProductInput>({
    resolver: zodResolver(dashboardProductSchema),
    defaultValues: formValues(product),
  });

  useEffect(() => {
    form.reset(formValues(product));
  }, [product, form]);

  async function submit(values: DashboardProductInput) {
    let imageCover = product?.imageCover;
    let images = values.existingImages;
    if (values.imageCover || values.images.length) {
      const data = new FormData();
      if (values.imageCover) data.set("imageCover", values.imageCover);
      for (const image of values.images) data.append("images", image);
      const uploaded = await uploadImages.mutateAsync({
        body: {
          imageCover: values.imageCover?.name,
          images: values.images.map((image) => image.name),
        },
        bodySerializer: () => data,
      });
      imageCover = uploaded?.data?.imageCover ?? imageCover;
      images = [...images, ...(uploaded?.data?.images ?? [])];
    }
    if (!imageCover) throw new Error(t("coverRequired"));
    const body = {
      title: values.title,
      description: values.description,
      price: values.price,
      priceAfterDiscount: values.discountValue
        ? Number(
            (
              values.price -
              (values.discountType === "fixed"
                ? Number(values.discountValue)
                : (values.price * Number(values.discountValue)) / 100)
            ).toFixed(2),
          )
        : null,
      discountType: values.discountValue ? values.discountType : undefined,
      stock: values.stock,
      isFreeShipping: values.isFreeShipping,
      imageCover: { url: imageCover.url, id: imageCover.id },
      images,
    };
    if (product?._id) {
      await updateProduct.mutateAsync({
        body,
        params: { path: { id: product._id } },
      });
    } else {
      await createProduct.mutateAsync({
        body: {
          ...body,
          category: values.category,
          brand: values.brand || undefined,
        },
      });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/products"] });
    router.push("/dashboard/products");
  }

  async function onSubmit(values: DashboardProductInput) {
    if (!product && !values.imageCover) {
      form.setError("imageCover", { message: t("coverRequired") });
      return;
    }
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: product ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return {
    brands: brands.data?.data ?? [],
    categories: categories.data?.data ?? [],
    form,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
