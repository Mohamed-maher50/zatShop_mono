import { useDeleteCoupon } from "@/features/coupons";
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
import { Coupon } from "@/features/dashboard/types";
import { ReactNode, useRef } from "react";
import { useTranslations } from "next-intl";

const DeleteCouponsDialog = ({
  coupon,
  children,
}: {
  coupon: Coupon;
  children: ReactNode;
}) => {
  const t = useTranslations("coupons.deleteDialog");
  const mutation = useDeleteCoupon();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deleteCouponHandler = () => {
    const request = mutation.mutateAsync(coupon._id);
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
            <Button variant={"destructive"} onClick={deleteCouponHandler}>
              {t("delete")}
            </Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
      {children}
    </Dialog>
  );
};

export default DeleteCouponsDialog;
