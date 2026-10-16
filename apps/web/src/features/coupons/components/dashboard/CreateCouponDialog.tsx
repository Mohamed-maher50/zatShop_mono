"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { CouponFormValues as couponFormValues } from "@repo/zod";
import { couponSchema as couponsSchema } from "@repo/zod";
import { useCreateCoupon, useUpdateCoupon } from "@/features/coupons";
import { toast } from "sonner";
import { AxiosError, AxiosResponse } from "axios";
import { apiResponse, Coupon } from "@/features/dashboard/types";
import { useTranslations } from "next-intl";

interface CouponDialogProps {
  coupon?: Coupon | null;
  children?: React.ReactNode;
}

export function Calendar24() {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(undefined);

  return (
    <div className="flex gap-4">
      <div className="flex flex-col gap-3">
        <Label htmlFor="date-picker" className="px-1">
          Date
        </Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker"
              className="w-32 justify-between font-normal"
            >
              {date ? date.toLocaleDateString() : "Select date"}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              onSelect={(date) => {
                setDate(date);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-col gap-3">
        <Label htmlFor="time-picker" className="px-1">
          Time
        </Label>
        <Input
          type="time"
          id="time-picker"
          step="1"
          defaultValue="10:30:00"
          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </div>
    </div>
  );
}

export function CreateCouponDialog({ coupon, children }: CouponDialogProps) {
  const t = useTranslations("coupons.dialog");
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const form = useForm<couponFormValues>({
    resolver: zodResolver(couponsSchema),
    defaultValues: {
      name: coupon?.name || "",
      discount: coupon?.discount || 0,
      expire: coupon?.expire
        ? new Date(coupon.expire).toISOString().split("T")[0]
        : "",
      active: coupon?.active ?? true,
    },
  });
  const mutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const successStatus = ({ data }: AxiosResponse<apiResponse<Coupon>>) => {
    closeRef.current?.click();
    if (coupon) {
      form.reset({
        name: data.data.name,
        active: data.data.active,
        discount: data.data.discount,
        expire: new Date(data.data.expire).toISOString().split("T")[0],
      });
    } else form.reset({});

    return !coupon
      ? `${t("addedSuccess")} ${data.data.name} ${t("successfully")}`
      : `${t("updatedSuccess")} ${data.data.name} ${t("successfully")}`;
  };
  const toastErrorStatus = (data: AxiosError) => {
    return data.status === 400 ? t("nameAlreadyUsed") : t("errorOccurred");
  };
  const onSubmit = (data: couponFormValues) => {
    if (!coupon) {
      const request = mutation.mutateAsync(data);
      toast.promise(request, {
        success: successStatus,
        loading: t("pleaseWait"),
        error: toastErrorStatus,
      });
    } else {
      const request = updateMutation.mutateAsync({
        id: coupon._id,
        data,
      });
      toast.promise(request, {
        success: successStatus,
        loading: t("pleaseWait"),
        error: toastErrorStatus,
      });
    }
  };

  return (
    <Dialog>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {coupon ? t("editCoupon") : t("addNewCoupon")}
          </DialogTitle>
          <DialogDescription>
            {coupon ? t("updateDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("couponCode")}</FormLabel>
                  <Input
                    {...field}
                    placeholder="SUMMER25"
                    className="font-mono uppercase"
                    onChange={(e) =>
                      field.onChange(e.target.value.toUpperCase())
                    }
                  />
                  <FormDescription>{t("useUppercase")}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="discount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("discountPercentage")}</FormLabel>
                  <div className="relative">
                    <Input
                      {...field}
                      type="number"
                      min="1"
                      max="100"
                      placeholder="25"
                      className="pr-8"
                      onChange={(event) =>
                        field.onChange(event.target.valueAsNumber)
                      }
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      %
                    </span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expire"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("expirationDate")}</FormLabel>
                  <Input {...field} value={field.value} type="date" />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      {t("activeStatus")}
                    </FormLabel>
                    <FormDescription>{t("usersCanUse")}</FormDescription>
                  </div>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <DialogClose asChild>
                <Button type="button" ref={closeRef} variant="outline">
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? t("saving")
                  : coupon
                    ? t("updateCoupon")
                    : t("createCoupon")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
