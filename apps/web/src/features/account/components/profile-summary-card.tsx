import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  return (
    <div className="flex min-w-0 items-center gap-3 py-2 text-start">
      <Avatar className="size-11">
        {image && <AvatarImage src={image} alt="" />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="break-words text-sm font-medium leading-6">
          <bdi>{name}</bdi>
        </h2>
        <p className="break-all text-xs leading-5 text-muted-foreground">
          <bdi dir="ltr">{email}</bdi>
        </p>
      </div>
    </div>
  );
}
