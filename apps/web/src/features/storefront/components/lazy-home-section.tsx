"use client";

import { lazy, Suspense, useState } from "react";
import type { ComponentProps } from "react";
import { useIntersectionObserver } from "usehooks-ts";
import { useTranslations } from "next-intl";
import { Button, Skeleton } from "@/components/ui";
import type { CollectionProducts } from "./collection-products";
import { CollectionProductsSkeleton } from "./collection-products-skeleton";

const Products = lazy(() =>
  import("./collection-products").then((module) => ({
    default: module.CollectionProducts,
  })),
);
const Values = lazy(() =>
  import("./storefront-values").then((module) => ({
    default: module.StorefrontValues,
  })),
);

type LazyHomeSectionProps =
  | ({ kind: "collection" } & Pick<
      ComponentProps<typeof CollectionProducts>,
      "query" | "title" | "variant"
    >)
  | { kind: "values" };

export function LazyHomeSection(props: LazyHomeSectionProps) {
  const t = useTranslations("homePage.collection");
  const { ref, isIntersecting } = useIntersectionObserver({
    rootMargin: "400px 0px",
    freezeOnceVisible: true,
  });
  const [requested, setRequested] = useState(false);
  const ready = isIntersecting || requested;
  const fallback =
    props.kind === "collection" ? (
      <CollectionProductsSkeleton
        count={props.query.limit}
        variant={props.variant}
      />
    ) : (
      <Skeleton
        aria-hidden="true"
        className="mb-16 h-64 w-full rounded-none motion-reduce:animate-none sm:h-40"
      />
    );

  return (
    <div ref={ref}>
      {ready ? (
        <Suspense fallback={fallback}>
          {props.kind === "collection" ? (
            <Products
              query={props.query}
              title={props.title}
              variant={props.variant}
            />
          ) : (
            <Values />
          )}
        </Suspense>
      ) : (
        <>
          {fallback}
          <Button
            type="button"
            variant="outline"
            onClick={() => setRequested(true)}
            className="my-4"
          >
            {t("loadMore")}
          </Button>
        </>
      )}
    </div>
  );
}
