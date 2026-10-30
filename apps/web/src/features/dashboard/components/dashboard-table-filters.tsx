"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

import type { UseFormReturn } from "react-hook-form";

import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import type { DashboardTableFilterValues } from "../schemas/dashboard-table-filter.schema";
import type { DashboardTableFilter } from "../types/dashboard-table.types";

interface DashboardTableFiltersProps {
  allLabel: string;
  applyLabel: string;
  clearLabel: string;
  filters: DashboardTableFilter[];
  form: UseFormReturn<DashboardTableFilterValues>;
  label: string;
  onReset: () => void;
  onSubmit: () => void;
}

export function DashboardTableFilters({
  allLabel,
  applyLabel,
  clearLabel,
  filters,
  form,
  label,
  onReset,
  onSubmit,
}: DashboardTableFiltersProps) {
  if (!filters.length) return null;

  return (
    <Form {...form}>
      <form
        className="mb-4 flex flex-col gap-3 rounded-lg border border-border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-end"
        onSubmit={onSubmit}
      >
        <div className="flex items-center gap-2 text-sm font-medium text-foreground sm:pb-2">
          <SlidersHorizontal aria-hidden="true" />
          {label}
        </div>
        {filters.map((filter) => (
          <FormField
            key={filter.key}
            control={form.control}
            name={filter.key}
            render={({ field }) => (
              <FormItem className="min-w-0 flex-1 sm:min-w-44">
                <FormLabel className="sr-only">{filter.label}</FormLabel>
                <FormControl>
                  {filter.type === "search" ? (
                    <Input
                      {...field}
                      placeholder={filter.placeholder ?? filter.label}
                      value={field.value ?? ""}
                    />
                  ) : (
                    <Select
                      value={field.value || "all"}
                      onValueChange={(value) =>
                        field.onChange(value === "all" ? "" : value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={filter.label} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="all">
                            {allLabel} {filter.label}
                          </SelectItem>
                          {filter.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                </FormControl>
              </FormItem>
            )}
          />
        ))}
        <div className="flex gap-2">
          <Button size="sm" type="submit">
            <Search aria-hidden="true" data-icon="inline-start" />
            {applyLabel}
          </Button>
          <Button size="sm" type="button" variant="outline" onClick={onReset}>
            <X aria-hidden="true" data-icon="inline-start" />
            {clearLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}
