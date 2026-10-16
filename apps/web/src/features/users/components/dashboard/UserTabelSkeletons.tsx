import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

export function UsersTableSkeleton() {
  return (
    <TableBody>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          {/* Coupon code */}
          <TableCell>
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-7 w-28 rounded-md" />
            </div>
          </TableCell>

          {/* email */}
          <TableCell>
            <Skeleton className="h-5 w-32" />
          </TableCell>

          {/* roles badge */}
          <TableCell>
            <Skeleton className="h-6 w-16 rounded-md" />
          </TableCell>

          {/* Expire date */}
          <TableCell>
            <Skeleton className="h-5 w-24" />
          </TableCell>

          {/* Created date */}
          <TableCell>
            <Skeleton className="h-5 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-24" />
          </TableCell>

          {/* Actions */}
          <TableCell>
            <div className="flex justify-end gap-2">
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}
