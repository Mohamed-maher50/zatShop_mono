"use client";

import { Link } from "@/lib/navigation";
import { useTranslations } from "next-intl";
import { apiQuery } from "@/lib";
import {
  Button, Card, CardContent, CardHeader, CardTitle, Checkbox,
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
  Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  Textarea,
} from "@/components/ui";
import { PageContainer, PageHeader, PageTitle, Paragraph } from "@/components";
import { useDashboardProductForm } from "../hooks/use-dashboard-product-form";

export function DashboardProductEditorView({ productId }: { productId?: string }) {
  const t = useTranslations("products.form");
  const productQuery = apiQuery.useQuery("get", "/products/{id}", {
    params: { path: { id: productId ?? "" } },
  }, { enabled: Boolean(productId) });
  const product = productQuery.data?.data;
  const { brands, categories, form, onSubmit } = useDashboardProductForm(product);

  if (productId && productQuery.isPending) {
    return <PageContainer variant="dashboard"><Paragraph>{t("loading")}</Paragraph></PageContainer>;
  }
  if (productId && (!product || productQuery.error)) {
    return <PageContainer variant="dashboard"><Paragraph>{t("loadError")}</Paragraph></PageContainer>;
  }

  return (
    <PageContainer variant="dashboard">
      <PageHeader variant="dashboard">
        <PageTitle variant="dashboard">{productId ? t("editTitle") : t("title")}</PageTitle>
        <Paragraph muted>{t("description")}</Paragraph>
      </PageHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="grid max-w-4xl gap-6">
          <Card>
            <CardHeader><CardTitle>{t("details")}</CardTitle></CardHeader>
            <CardContent className="grid gap-5">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>{t("titleLabel")}</FormLabel>
                  <FormControl><Input {...field} autoFocus /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>{t("descriptionLabel")}</FormLabel>
                  <FormControl><Textarea {...field} rows={5} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem><FormLabel>{t("categoryLabel")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={Boolean(productId)}>
                      <FormControl><SelectTrigger><SelectValue placeholder={t("choose")} /></SelectTrigger></FormControl>
                      <SelectContent>{categories.map((category) => category._id && (
                        <SelectItem key={category._id} value={category._id}>{category.name}</SelectItem>
                      ))}</SelectContent>
                    </Select><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="brand" render={({ field }) => (
                  <FormItem><FormLabel>{t("brandLabel")}</FormLabel>
                    <Select value={field.value || undefined} onValueChange={field.onChange} disabled={Boolean(productId)}>
                      <FormControl><SelectTrigger><SelectValue placeholder={t("choose")} /></SelectTrigger></FormControl>
                      <SelectContent>{brands.map((brand) => brand._id && (
                        <SelectItem key={brand._id} value={brand._id}>{brand.name}</SelectItem>
                      ))}</SelectContent>
                    </Select><FormMessage /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t("pricing")}</CardTitle></CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <FormField control={form.control} name="price" render={({ field }) => (
                <FormItem><FormLabel>{t("priceLabel")}</FormLabel>
                  <FormControl><Input {...field} type="number" min={0} step="0.01"
                    onChange={(event) => field.onChange(event.target.valueAsNumber)} /></FormControl>
                  <FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="discountType" render={({ field }) => (
                <FormItem><FormLabel>{t("discountTypeLabel")}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent><SelectItem value="fixed">{t("discountFixed")}</SelectItem><SelectItem value="percentage">{t("discountPercentage")}</SelectItem></SelectContent>
                  </Select>
                  <FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="discountValue" render={({ field }) => (
                <FormItem><FormLabel>{t("discountLabel")}</FormLabel>
                  <FormControl><Input {...field} type="number" min={0} step="0.01" /></FormControl>
                  <FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="stock" render={({ field }) => (
                <FormItem><FormLabel>{t("stockLabel")}</FormLabel>
                  <FormControl><Input {...field} type="number" min={0}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)} /></FormControl>
                  <FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="isFreeShipping" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel>{t("freeShippingLabel")}</FormLabel>
                </FormItem>
              )} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t("media")}</CardTitle></CardHeader>
            <CardContent className="grid gap-5">
              {product?.imageCover?.url && <a className="text-sm underline" href={product.imageCover.url}
                target="_blank" rel="noreferrer">{t("currentCover")}</a>}
              <FormField control={form.control} name="imageCover" render={({ field }) => (
                <FormItem><FormLabel>{t("coverLabel")}</FormLabel>
                  <FormControl><Input name={field.name} ref={field.ref} type="file"
                    accept="image/jpeg,image/png,image/webp" onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.files?.[0])} /></FormControl>
                  <FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="images" render={({ field }) => (
                <FormItem><FormLabel>{t("galleryLabel")}</FormLabel>
                  <FormControl><Input name={field.name} ref={field.ref} type="file" multiple
                    accept="image/jpeg,image/png,image/webp" onBlur={field.onBlur}
                    onChange={(event) => field.onChange(Array.from(event.target.files ?? []))} /></FormControl>
                  <FormMessage /></FormItem>
              )} />
              {form.watch("existingImages").length > 0 && <div className="grid gap-3">
                <Paragraph muted>{t("currentGallery", { count: form.watch("existingImages").length })}</Paragraph>
                {form.watch("existingImages").map((image, index) => (
                  <div key={`${image.id ?? image.url}-${index}`} className="flex items-center justify-between gap-3 rounded-md border p-3">
                    <a className="min-w-0 truncate text-sm underline" href={image.url} target="_blank" rel="noreferrer">
                      {t("galleryImage", { number: index + 1 })}
                    </a>
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                      form.setValue("existingImages", form.getValues("existingImages").filter((_, imageIndex) => imageIndex !== index), {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}>{t("removeImage")}</Button>
                  </div>
                ))}
              </div>}
            </CardContent>
          </Card>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" type="button" asChild>
              <Link href="/dashboard/products">{t("cancel")}</Link>
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("submitting") : productId ? t("save") : t("submit")}
            </Button>
          </div>
        </form>
      </Form>
    </PageContainer>
  );
}
