"use client";

import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, LoaderIcon } from "lucide-react";

import { PopoverClose } from "@radix-ui/react-popover";
import { useCallback, useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "./command";
import { CommandList } from "cmdk";
import { useTranslations } from "next-intl";

interface Props<T extends object> {
  title?: string;
  value?: T | string;
  valueKey: keyof T;
  options: T[];
  disabled?: boolean;
  size?: number;
  isLoading?: boolean;
  inputValue: string;
  renderText: (value: T | string) => string;
  onChange?: (value: T) => void;
  hasMoreOptions?: boolean;
  searchFn: (search: string) => void;
}
const ComboBox = <T extends object>({
  title,
  value,
  valueKey,
  disabled = false,
  isLoading = false,
  inputValue,
  renderText,
  onChange,
  searchFn,
  options,
  hasMoreOptions = false,
}: Props<T>) => {
  const t = useTranslations("common");
  return (
    <Popover modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-between",
            !value && "text-muted-foreground",
          )}
          disabled={disabled}
        >
          <div className="truncate">
            {value ? renderText(value) : `${t("select")} ${title}`}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="PopoverContent p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={`${t("search")} ${title}...`}
            value={typeof inputValue === "string" ? inputValue : ""}
            onValueChange={searchFn}
          />
          <CommandList>
            <CommandEmpty>{t("noItemFound")}</CommandEmpty>
            <CommandGroup className="max-h-60 overflow-y-auto">
              <CommandItem asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  hidden={!isLoading}
                  className="w-full h-7"
                  disabled={isLoading}
                >
                  <LoaderIcon className="w-4 h-4 animate-spin" />
                </Button>
              </CommandItem>
              <PopoverClose asChild>
                <div>
                  {options.map((option) => (
                    <CommandItem
                      value={option[valueKey] as string}
                      key={option[valueKey] as string}
                      onSelect={() => onChange?.(option)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          option[valueKey] ===
                            (typeof value === "object"
                              ? value?.[valueKey]
                              : value)
                            ? "opacity-100"
                            : "opacity-0",
                        )}
                      />
                      {renderText(option)}
                    </CommandItem>
                  ))}
                </div>
              </PopoverClose>
              <CommandItem asChild>
                {hasMoreOptions && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-7"
                    // onClick={getMoreOptions}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <LoaderIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      "Load More ↓"
                    )}
                  </Button>
                )}
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBox;
