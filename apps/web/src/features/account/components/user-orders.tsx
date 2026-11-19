"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui";
import { apiQuery } from "@/lib/tanstask.lib";
import { Link } from "@/lib/navigation";

import { OrderCard } from "./order-card";

export function UserOrders({ userId }: { userId: string }) {
  const t = useTranslations("account.orders");
  const [page, setPage] = useState(1);
  const ordersQuery = apiQuery.useQuery(
    "get",
    "/orders",
    {
      params: { query: { user: userId, page, limit: 10, sort: "-createdAt" } },
    },
    { enabled: Boolean(userId), placeholderData: undefined },
  );
  const orders = ordersQuery.data?.data ?? [];
  const pagination = ordersQuery.data?.paginationResult;

  return (
    <section className="flex flex-col gap-5">
      <div>
        <SectionTitle variant="compact">{t("title")}</SectionTitle>
        <Paragraph size="small" muted className="mt-3">
          {t("description")}
        </Paragraph>
      </div>
      {!userId || ordersQuery.isError ? (
        <div className="flex flex-col items-start gap-3 border p-6">
          <p role="alert">{t("loadError")}</p>
          {userId && (
            <Button variant="outline" onClick={() => ordersQuery.refetch()}>
              {t("retry")}
            </Button>
          )}
        </div>
      ) : ordersQuery.isPending ? (
        <p role="status" className="py-8 text-sm text-muted-foreground">
          {t("loading")}
        </p>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border p-8 text-center">
          <p>{t("empty")}</p>
          <Button asChild variant="outline">
            <Link href="/search">{t("shop")}</Link>
          </Button>
        </div>
      ) : (
        <>
          {ordersQuery.data?.results != null && (
            <p className="text-xs text-muted-foreground">
              {t("orderCount", { count: ordersQuery.data.results })}
            </p>
          )}
          {orders.map((order, index) => (
            <OrderCard
              key={order._id ?? order.publicId ?? index}
              order={order}
            />
          ))}
        </>
      )}
      {(page > 1 || (pagination?.numberOfPages ?? 0) > 1) && (
        <nav
          aria-label={t("pagination")}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <Button
            variant="outline"
            disabled={page === 1 || ordersQuery.isFetching}
            onClick={() => setPage(page - 1)}
          >
            {t("previous")}
          </Button>
          <span className="text-xs">
            {t("page", { page, total: pagination?.numberOfPages ?? page })}
          </span>
          <Button
            variant="outline"
            disabled={
              ordersQuery.isError ||
              ordersQuery.isFetching ||
              !pagination?.nextPage
            }
            onClick={() => setPage(page + 1)}
          >
            {t("next")}
          </Button>
        </nav>
      )}
    </section>
  );
}
