"use client";

import {
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";

interface CustomPaginationProps {
  disabled?: boolean;
  nextLabel: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  page: number;
  pageCount: number;
  pageSize: number;
  pageSizeLabel: string;
  previousLabel: string;
  summary: string;
}

const pageSizes = [10, 20, 50] as const;

export function CustomPagination({
  disabled = false,
  nextLabel,
  onPageChange,
  onPageSizeChange,
  page,
  pageCount,
  pageSize,
  pageSizeLabel,
  previousLabel,
  summary,
}: CustomPaginationProps) {
  return (
    <nav
      aria-label={summary}
      className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="text-muted-foreground">{summary}</span>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-muted-foreground">{pageSizeLabel}</span>
        <Select
          disabled={disabled}
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
        >
          <SelectTrigger aria-label={pageSizeLabel} size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button
          disabled={disabled || page <= 1}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => onPageChange(page - 1)}
        >
          {previousLabel}
        </Button>
        <Button
          disabled={disabled || page >= Math.max(pageCount, 1)}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => onPageChange(page + 1)}
        >
          {nextLabel}
        </Button>
      </div>
    </nav>
  );
}
