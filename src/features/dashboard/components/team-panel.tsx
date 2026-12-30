import Link from "next/link";
import { ArrowRight, DotsThree } from "@phosphor-icons/react";
import { SectionCard } from "@/components/shared/section-card";
import { PersonAvatar } from "@/components/shared/person-avatar";
import type { Team } from "../schema";

export function TeamPanel({ team }: { team: Team }) {
  return (
    <SectionCard
      className="min-w-0 lg:col-span-5 xl:col-span-4"
      title="团队"
      description={`${team.onlineCount} 人在线`}
      action={
        <Link
          href="/members"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          查看全部
          <ArrowRight className="size-3" />
        </Link>
      }
    >
      <ul className="divide-y">
        {team.members.map((member) => (
          <li key={member.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <PersonAvatar
              name={member.name}
              src={member.avatar}
              online={member.online}
              className="size-8"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{member.name}</div>
              <div className="truncate text-[11px] text-muted-foreground">
                {member.role}
              </div>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {member.openIssues} 个问题
            </span>
            <button
              type="button"
              className="text-subtle-foreground transition-colors hover:text-foreground"
              aria-label={`${member.name} 的更多操作`}
            >
              <DotsThree weight="bold" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
