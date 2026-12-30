"use client";

import { Hourglass } from "@phosphor-icons/react";
import { PageHeader } from "@/components/shared/page-header";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="page-blocks mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <PageHeader title={title} description={description} />
      <div className="flex min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-card px-4 text-center">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-lavender text-violet">
          <Hourglass weight="fill" className="size-5" />
        </span>
        <p className="text-sm font-medium">页面正在重做中</p>
        <p className="max-w-sm text-xs text-muted-foreground">
          该模块将在后续步骤中按新版设计系统完整实现，首页与整体框架已可正常使用。
        </p>
      </div>
    </div>
  );
}
