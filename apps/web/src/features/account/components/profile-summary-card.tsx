import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { useTranslations } from "next-intl";

interface ProfileSummaryCardProps {
  initials: string;
  name: string;
  email: string;
  image?: string | null;
}

export function ProfileSummaryCard({
  initials,
  name,
  email,
  image,
}: ProfileSummaryCardProps) {
  const t = useTranslations("account.summary");

  return (
    <Card className="gap-0 rounded-none border-0 bg-muted p-7 shadow-none">
      <Avatar className="mb-5 size-14">
        {image && <AvatarImage src={image} alt="" />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <h2 className="text-xl font-medium tracking-tight">{name}</h2>
      <p className="mt-2 break-all text-xs text-muted-foreground">{email}</p>
      <Badge
        variant="outline"
        className="mt-5 w-fit rounded-none text-[9px] font-normal"
      >
        {t("accountProfile")}
      </Badge>
      <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
        {t("syncNotice")}
      </p>
    </Card>
  );
}
