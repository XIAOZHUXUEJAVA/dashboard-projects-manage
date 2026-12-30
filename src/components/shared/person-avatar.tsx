import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  if (/^[\u4e00-\u9fa5]/.test(trimmed)) {
    return trimmed.slice(0, 1);
  }
  const parts = trimmed.split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const toneClass = {
  muted: "text-[10px]",
  lavender: "bg-lavender text-xs font-medium text-violet",
} as const;

export function PersonAvatar({
  name,
  src,
  className,
  tone = "muted",
  online,
}: {
  name: string;
  src?: string;
  className?: string;
  tone?: keyof typeof toneClass;
  online?: boolean;
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <Avatar className={cn("size-6 rounded-full", className)}>
        {src ? <AvatarImage src={src} alt={name} /> : null}
        <AvatarFallback className={toneClass[tone]}>
          {getInitials(name)}
        </AvatarFallback>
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
        <PersonAvatar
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
