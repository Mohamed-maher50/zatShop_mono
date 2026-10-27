import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface ProfileSummaryCardProps {
  initials: string;
  name: string;
  email?: string;
}

export function ProfileSummaryCard({
  initials,
  name,
  email,
}: ProfileSummaryCardProps) {
  return (
    <Card className="gap-0 rounded-none border-0 bg-muted p-7 shadow-none">
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-lg font-medium text-primary-foreground">
        {initials}
      </div>
      <h2 className="text-xl font-medium tracking-tight">{name}</h2>
      <p className="mt-2 break-all text-xs text-muted-foreground">
        {email ?? "Make yourself at home."}
      </p>
      <Badge
        variant="outline"
        className="mt-5 w-fit rounded-none text-[9px] font-normal"
      >
        Guest profile · this browser
      </Badge>
      <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
        These details are stored locally on this device. This is not a signed-in
        or verified online account.
      </p>
    </Card>
  );
}
