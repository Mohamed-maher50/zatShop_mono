"use client";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import { Button } from "@/components/ui/button";
import debounce from "debounce";
import useRestQuery from "@/hooks/use-restQuery";
import { useCallback, useMemo, useState } from "react";
const useUserQueryStates = () => {
  return useQueryStates({
    keyword: parseAsString.withDefault(""),
    role: parseAsString.withDefault(""),
    isDeleted: parseAsString.withDefault("all"),
  });
};

const UserFiltration = () => {
  const [query, setQuery] = useUserQueryStates();
  const { isDeleted, keyword, role } = query;

  const handleQueryChange = useCallback(
    (key: string) => (val: string) => setQuery({ [key]: val }),
    [setQuery],
  );
  const resetQuery = useRestQuery();
  const tFiltration = useTranslations("users.filtration");

  const onSearch = useMemo(
    () =>
      debounce((value: string) => {
        handleQueryChange("keyword")(value);
      }, 1000),
    [handleQueryChange],
  );
  const [queryValue, setQueryValue] = useState(() => keyword);

  return (
    <div className="bg-card border border-border rounded-xl p-6 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={tFiltration("searchPlaceholder")}
              value={queryValue}
              onChange={(e) => {
                setQueryValue(e.target.value);
                onSearch(e.target.value);
              }}
              spellCheck={false}
              className="pl-9"
            />
          </div>
          <Select value={role} onValueChange={handleQueryChange("role")}>
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("role")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tFiltration("allRoles")}</SelectItem>
              <SelectItem value="user">{tFiltration("user")}</SelectItem>
              <SelectItem value="manager">{tFiltration("manager")}</SelectItem>
              <SelectItem value="admin">{tFiltration("admin")}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={isDeleted}
            onValueChange={handleQueryChange("isDeleted")}
          >
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tFiltration("allStatus")}</SelectItem>
              <SelectItem value="false">{tFiltration("active")}</SelectItem>
              <SelectItem value="true">{tFiltration("inactive")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetQuery();
              setQueryValue("");
            }}
          >
            {tFiltration("clearFilters")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UserFiltration;
