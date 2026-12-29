"use client";

import Link from "next/link";
import { CheckCircle, Clock } from "@phosphor-icons/react";
import { SectionCard } from "@/components/shared/section-card";
import { AvatarStack } from "@/components/shared/member-avatar";
import { useMembersQuery } from "@/features/members/queries";
import type { Meeting } from "../schema";

export function UpcomingMeetings({ meetings }: { meetings: Meeting[] }) {
  const { data: membersData } = useMembersQuery();
  const memberMap = new Map((membersData?.items ?? []).map((m) => [m.id, m]));

  return (
    <SectionCard
      title="即将到来的会议"
      description="今天与明天"
      action={
        <Link
          href="/calendar"
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          日历
        </Link>
      }
    >
      <ul className="divide-y">
        {meetings.map((meeting) => {
          const meetingMembers = meeting.memberIds
            .map((id) => memberMap.get(id))
            .filter((m): m is NonNullable<typeof m> => Boolean(m));
          return (
            <li key={meeting.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {meeting.title}
                </span>
                {meeting.startsIn ? (
                  <span className="shrink-0 rounded-lg bg-tone-violet px-1.5 py-0.5 text-[10px] font-medium text-tone-violet-foreground">
                    {meeting.startsIn}
                  </span>
                ) : null}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {meeting.when}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <AvatarStack members={meetingMembers} max={4} size="size-[22px]" />
                <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CheckCircle weight="fill" className="size-3.5 text-green" />
                    {meeting.accepted}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock weight="fill" className="size-3.5 text-amber" />
                    {meeting.pending}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
