"use client";

import { ReactNode, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";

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
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { User } from "@/features/dashboard/types";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UserFormValues as userFormValues } from "@repo/zod";
import { userSchema } from "@repo/zod";
import { useUpdateUser } from "@/features/users";
import { toast } from "sonner";

interface UserDialogProps {
  user?: User | null;
  children: ReactNode;
}

const defaultValues: userFormValues = {
  name: "",
  email: "",
  phone: "",
  role: "user",
  isDeleted: false,
};
export function UserDialog({ user, children }: UserDialogProps) {
  const t = useTranslations("users.dialog");
  const cancelRef = useRef<HTMLButtonElement>(null);

  const form = useForm<userFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: user || defaultValues,
  });
  const useUpdateUserMutations = useUpdateUser();

  const handleSubmit = (data: userFormValues) => {
    if (!user?._id) return;
    const request = useUpdateUserMutations.mutateAsync({ id: user._id, data });
    toast.promise(request, {
      loading: t("update.loading"),
      success: t("update.success"),
      error: t("update.error"),
      finally: () => {
        cancelRef.current?.click();
      },
    });
  };

  return (
    <Dialog>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? t("editUser") : t("addNewUser")}</DialogTitle>
          <DialogDescription>
            {user ? t("updateDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            // eslint-disable-next-line react-hooks/refs
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fullName")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("enterFullName")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("email")}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="user@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("phoneNumber")}</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("role")}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("selectRole")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="user">{t("user")}</SelectItem>
                      <SelectItem value="manager">{t("manager")}</SelectItem>
                      <SelectItem value="admin">{t("admin")}</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isDeleted"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between py-2">
                  <div>
                    <FormLabel>{t("activeStatus")}</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      {t("userCanAccess")}
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      dir="ltr"
                      checked={!field.value}
                      onCheckedChange={(v) => field.onChange(!v)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <DialogClose asChild>
                <Button ref={cancelRef} type="button" variant="outline">
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button type="submit">
                {user ? t("updateUser") : t("createUser")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
