"use client";

import { ChangeEvent, useId } from "react";

import { LoaderCircleIcon, SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
interface SearchInputProps {
  value?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
}

const SearchInput = ({ value, onChange, isLoading }: SearchInputProps) => {
  const t = useTranslations("common");
  return (
    <div className="w-full  space-y-2">
      <div className="relative">
        <div className="text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50">
          <SearchIcon className="size-4" />
          <span className="sr-only">{t("search")}</span>
        </div>
        <Input
          type="search"
          placeholder={t("search") + "..."}
          value={value}
          onChange={onChange}
          className="peer px-9 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none"
        />
        {isLoading && (
          <div className="text-muted-foreground pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center pr-3 peer-disabled:opacity-50">
            <LoaderCircleIcon className="size-4 animate-spin" />
            <span className="sr-only">{t("loading")}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchInput;
