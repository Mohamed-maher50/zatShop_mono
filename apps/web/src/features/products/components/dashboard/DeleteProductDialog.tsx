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
import { Product } from "@/features/dashboard/types";
import { ReactNode, useRef } from "react";
import { useDeleteProduct } from "@/features/products";
import { useTranslations } from "next-intl";

const DeleteProductDialog = ({
  product,
  children,
}: {
  product: Product;
  children: ReactNode;
}) => {
  const t = useTranslations("products.deleteDialog");
  const mutation = useDeleteProduct();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deleteProductHandler = () => {
    const request = mutation.mutateAsync(product._id);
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
            <Button variant={"destructive"} onClick={deleteProductHandler}>
              {t("delete")}
            </Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
      {children}
    </Dialog>
  );
};

export default DeleteProductDialog;
