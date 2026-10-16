import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Brand } from "@/features/dashboard/types";
import { ReactNode, useRef } from "react";
import { useDeleteBrand } from "@/features/brands";
import { useTranslations } from "next-intl";

const DeleteBrandDialog = ({
  brand,
  children,
}: {
  brand: Brand;
  children: ReactNode;
}) => {
  const t = useTranslations("brands.deleteDialog");
  const mutation = useDeleteBrand();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deleteBrandHandler = () => {
    const request = mutation.mutateAsync(brand._id);
    toast.promise(request, {
      loading: t("waiting"),
      success: () => {
        cancelButtonRef.current?.click();
        return t("success");
      },
      error: t("error"),
    });
  };

  return (
    <Dialog>
      <DialogContent>
        <DialogTitle>{t("title")}</DialogTitle>
        <DialogFooter>
          <DialogClose asChild>
            <Button ref={cancelButtonRef}>{t("close")}</Button>
          </DialogClose>
          <DialogTrigger asChild>
            <Button variant={"destructive"} onClick={deleteBrandHandler}>
              {t("delete")}
            </Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
      {children}
    </Dialog>
  );
};

export default DeleteBrandDialog;
