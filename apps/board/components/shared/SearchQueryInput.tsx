import debounce from "debounce";
import { parseAsString, useQueryState } from "nuqs";
import { useEffect, useMemo, useState } from "react";
import SearchInput from "./SearchInput";

const SearchQueryInput = () => {
  const [keyword, setKeyword] = useQueryState(
    "keyword",
    parseAsString.withDefault(""),
  );
  const [value, setValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const delaySearch = useMemo(
    () =>
      debounce((val: string) => {
        setKeyword(val || null);
        setIsSearching(false);
      }, 500),
    [setKeyword],
  );

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue(val);

    if (!isSearching) setIsSearching(true);
    delaySearch(val);
  };

  useEffect(() => {
    return () => delaySearch.clear();
  }, [delaySearch]);

  return (
    <SearchInput value={value} onChange={onChange} isLoading={isSearching} />
  );
};

export default SearchQueryInput;
