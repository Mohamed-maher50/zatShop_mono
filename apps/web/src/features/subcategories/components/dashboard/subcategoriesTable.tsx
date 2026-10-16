import {
  useSubCategoriesQuery,
  useSubCategoryQuery,
} from "@/features/subcategories";
import React, { memo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import SearchInput from "@/features/dashboard/components/shared/SearchInput";
import { SubcategoryDialog } from "./SubcategoryDialog";
import { DialogTrigger } from "@/components/ui/dialog";
import { Category } from "@/features/dashboard/types";
import { useTranslations } from "next-intl";
import DeleteSubcategoryDialog from "./DeleteSubcategoryDialog";
interface subcategoriesTableProps {
  category: Category;
}
function SubcategoriesTable({ category }: subcategoriesTableProps) {
  const [searchValue, setSearchValue] = useState("");
  const [search] = useDebounceValue(searchValue, 500);
  const query = search ? `&keyword=${search}` : "";
  const t = useTranslations("subcategories.table");
  const { data, isFetching } = useSubCategoriesQuery(
    `?category=${category._id}${query}`,
  );
  return (
    <>
      <div className="flex gap-2">
        <SearchInput
          onChange={(e) => setSearchValue(e.target.value)}
          value={searchValue}
          isLoading={isFetching}
        />
        <SubcategoryDialog category={category}>
          <DialogTrigger asChild>
            <Button size={"sm"} variant={"outline"}>
              {t("addSubcategory")}
            </Button>
          </DialogTrigger>
        </SubcategoryDialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("subcategoryName")}</TableHead>
            <TableHead>{t("created")}</TableHead>
            <TableHead className="text-right">{t("actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.data?.map((subcat) => (
            <TableRow key={subcat._id}>
              <TableCell>
                <p className="font-medium text-foreground">{subcat.name}</p>
              </TableCell>

              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {formatDate(subcat.createdAt)}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <SubcategoryDialog category={category} subcategory={subcat}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                  </SubcategoryDialog>
                  <DeleteSubcategoryDialog subcategory={subcat}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </DialogTrigger>
                  </DeleteSubcategoryDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

export default memo(SubcategoriesTable);
