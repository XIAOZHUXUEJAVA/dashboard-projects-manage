"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarBlank,
  FolderPlus,
  ListChecks,
  UserPlus,
} from "@phosphor-icons/react";

const actions = [
  {
    title: "新建项目",
    subtitle: "从模板开始",
    icon: FolderPlus,
    iconClass: "bg-lavender text-violet",
    href: null,
  },
  {
    title: "新建问题",
    subtitle: "记录待办与缺陷",
    icon: ListChecks,
    iconClass: "bg-sky text-blue",
    href: "/issues",
  },
  {
    title: "安排会议",
    subtitle: "同步团队日程",
    icon: CalendarBlank,
    iconClass: "bg-peach text-orange",
    href: "/calendar",
  },
  {
    title: "邀请成员",
    subtitle: "添加协作者",
    icon: UserPlus,
    iconClass: "bg-mint text-green",
    href: "/members",
  },
];

const itemClass =
  "group flex h-14 items-center gap-3 rounded-2xl border bg-card px-3 text-left transition duration-200 ease-[var(--ease-out-soft)] hover:border-foreground/15 hover:bg-muted/30 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none motion-reduce:active:scale-100 md:h-16 md:px-4";

export function QuickActions({ onNewProject }: { onNewProject: () => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
      {actions.map((action) => {
        const Icon = action.icon;
        const content = (
          <>
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-xl md:size-9 ${action.iconClass}`}
            >
              <Icon weight="fill" className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {action.title}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {action.subtitle}
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              weight="bold"
              className="size-3.5 shrink-0 text-subtle-foreground/70 transition-colors duration-200 group-hover:text-foreground group-focus-visible:text-foreground motion-reduce:transition-none"
            />
          </>
        );

        if (action.href) {
          return (
            <Link key={action.title} href={action.href} className={itemClass}>
              {content}
            </Link>
          );
        }
        return (
          <button
            key={action.title}
            type="button"
            onClick={onNewProject}
            className={itemClass}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
