import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function MemberAvatar({
  name,
  src,
  className,
  online,
}: {
  name: string;
  src?: string;
  className?: string;
  online?: boolean;
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <Avatar className={cn("size-6 rounded-full", className)}>
        {src ? <AvatarImage src={src} alt={name} /> : null}
        <AvatarFallback className="text-[10px]">{name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      {online ? (
        <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full bg-green ring-2 ring-card" />
      ) : null}
    </span>
  );
}

export function AvatarStack({
  members,
  max = 3,
  size = "size-5",
  ringClassName = "ring-card",
}: {
  members: { id: string; name: string; avatar?: string }[];
  max?: number;
  size?: string;
  ringClassName?: string;
}) {
  const shown = members.slice(0, max);
  const rest = members.length - shown.length;
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((member) => (
        <MemberAvatar
          key={member.id}
          name={member.name}
          src={member.avatar}
          className={cn(size, "ring-2", ringClassName)}
        />
      ))}
      {rest > 0 ? (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground ring-2",
            ringClassName,
            size
          )}
        >
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
