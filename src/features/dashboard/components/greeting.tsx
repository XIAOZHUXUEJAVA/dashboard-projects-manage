"use client";

import Link from "next/link";
import { Plus } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useMeQuery } from "@/features/auth/queries";
import type { GreetingStats } from "../schema";

export function DashboardGreeting({
  stats,
  onNewProject,
}: {
  stats: GreetingStats;
  onNewProject: () => void;
}) {
  const { data: user } = useMeQuery();

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">
          你好，{user?.name ?? "陈默"}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          你有{" "}
          <Link href="/inbox" className="font-medium text-foreground hover:underline">
            {stats.updates} 条新动态
          </Link>{" "}
          和{" "}
          <Link href="/issues" className="font-medium text-brand hover:underline">
            {stats.dueToday} 个今天到期的问题
          </Link>
          。
        </p>
      </div>
      <Button
        size="sm"
        className="h-8 gap-1.5 rounded-xl px-3 text-xs"
        onClick={onNewProject}
      >
        <Plus weight="bold" className="size-3.5" />
        新建项目
      </Button>
    </div>
  );
}
