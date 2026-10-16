"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge, BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, CheckCircle2, XCircle } from "lucide-react";

import { useUsersQuery } from "@/features/users";
import { UserRoles } from "@/features/dashboard/types";
import { useTranslations } from "next-intl";
import { formatDate } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { UsersTableSkeleton } from "./UserTabelSkeletons";
import { DialogTrigger } from "@/components/ui/dialog";
import { UserDialog } from "./user-dialog";

const roleBadgeVariants: Record<UserRoles, BadgeVariant> = {
  admin: "default",
  manager: "secondary",
  user: "outline",
};
export function UsersTable() {
  const t = useTranslations("users.table");
  const searchParams = useSearchParams();
  const { data, isLoading: isUsersLoading } = useUsersQuery(
    `?limit=8&${searchParams.toString()}`,
  );

  if (data?.results === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">{t("noUsersFound")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-start">{t("name")}</TableHead>
              <TableHead className="text-start">{t("contact")}</TableHead>
              <TableHead className="text-start">{t("role")}</TableHead>
              <TableHead className="text-start">{t("status")}</TableHead>
              <TableHead className="text-start">{t("wishlist")}</TableHead>
              <TableHead className="text-start">{t("joined")}</TableHead>
              <TableHead className="text-end">{t("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          {isUsersLoading && <UsersTableSkeleton />}
          <TableBody>
            {data?.data?.map((user) => (
              <TableRow key={user._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{user.name}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-0.5">
                    <p className="text-sm">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.phone}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={roleBadgeVariants[user.role]}
                    className="capitalize"
                  >
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {!user.isDeleted ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-sm">{t("active")}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-destructive" />
                        <span className="text-sm">{t("inactive")}</span>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {user.wishlist.length} {t("items")}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <UserDialog user={user}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                    </UserDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
