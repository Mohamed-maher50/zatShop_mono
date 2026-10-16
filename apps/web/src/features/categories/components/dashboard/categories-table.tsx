"use client";

import { Button } from "@/components/ui/button";
import { Edit, FolderTree, Loader2, ChevronRight } from "lucide-react";
import { CategoryDialog } from "./category-dialog";
import { useCategoriesQuery } from "@/features/categories";
import { useSearchParams } from "next/navigation";

import { DialogTrigger } from "@/components/ui/dialog";
import CategoryDeleteDialog from "./categoryDeleteDialog";
import CategoriesFiltrationbar from "./CategoriesFiltrationbar";
const Loader = () => {
  return <div>subcategories loading..</div>;
};
const SubcategoriesTable = dynamic(
  async () =>
    await import("@/features/subcategories/components/dashboard/subcategoriesTable"),
  {
    ssr: false,
    loading: Loader,
  },
);
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
export function CategoriesTable() {
  const searchParams = useSearchParams();
  const { isFetching, data, isError } = useCategoriesQuery(
    `?limit=10&${searchParams.toString()}`,
  );
  const t = useTranslations();
  if (!data?.data.length) return <>loading..</>;
  if (isFetching) return <>loading..</>;
  return (
    <>
      <div className="bg-card border border-border rounded-xl p-4 md:p-6 mb-6">
        <div className="flex flex-col gap-4">
          <CategoriesFiltrationbar />
          <div className="flex items-center gap-2 text-xs md:text-sm">
            {isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <span className="text-muted-foreground">
                {data?.results} total •
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-4">
        {/* Parent Categories */}
        {data?.data?.map((category) => {
          return (
            <div
              key={category._id}
              className="bg-card border border-border rounded-xl overflow-hidden"
            >
              <Collapsible defaultValue={category._id}>
                <CategoryDialog operation="edit" category={category}>
                  <div className="p-4 bg-muted/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <CollapsibleTrigger className="group">
                      <div className="flex items-center gap-3">
                        <ChevronRight className=" rtl:rotate-y-180 rtl:group-data-[state=open]:-rotate-90 group-data-[state=open]:rotate-90 duration-300" />
                        <FolderTree className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {category.name}
                          </h3>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <div className="flex items-center gap-2">
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <CategoryDeleteDialog category={category} />
                    </div>
                  </div>
                  <CollapsibleContent>
                    <div className=" p-9 bg-muted/85 ">
                      <SubcategoriesTable category={category} />
                    </div>
                  </CollapsibleContent>
                </CategoryDialog>
              </Collapsible>
            </div>
          );
        })}
      </div>
    </>
  );
}
