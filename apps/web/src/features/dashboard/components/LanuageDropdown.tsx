import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDownIcon, GlobeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LANGUAGES_FLAGS, supportedLanguages } from "@/constants/locales";
import Cookies from "js-cookie";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/lib/i18n/navigation";
const LanguagesDropdown = () => {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const handleChangeLanguages = (locale: supportedLanguages) => {
    Cookies.set("NEXT_LOCALE", locale);
    router.push(pathname, { locale, scroll: false });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2">
          <GlobeIcon className="h-4 w-4" />
          <span>{LANGUAGES_FLAGS[locale as supportedLanguages]}</span>
          <ChevronDownIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-45">
        <DropdownMenuLabel>Select Language</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup defaultValue={locale} value={locale}>
          <DropdownMenuRadioItem
            onClick={handleChangeLanguages.bind(null, "en")}
            value="en"
          >
            English
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            onClick={handleChangeLanguages.bind(null, "ar")}
            className="font-arabic"
            value="ar"
          >
            العربية
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguagesDropdown;
