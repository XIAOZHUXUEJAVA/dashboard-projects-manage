"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Bell, Clock, UserPlus } from "@phosphor-icons/react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AvatarStack } from "@/components/shared/member-avatar";
import { getNavTitle } from "@/config/nav";
import { useSummaryQuery } from "@/features/dashboard/queries";
import { CommandSearch } from "./command-search";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const title = getNavTitle(pathname) ?? "页面";
  const reduceMotion = useReducedMotion();
  const { data } = useSummaryQuery();
  const members = data?.team.members ?? [];

  return (
    <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/85 px-gutter backdrop-blur lg:rounded-t-2xl">
      <SidebarTrigger className="-ml-1 size-7" />
      <Separator orientation="vertical" className="mr-1 self-center data-vertical:h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink render={<Link href="/" />}>工作台</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">
              <motion.span
                key={pathname}
                className="inline-block"
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {title}
              </motion.span>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="mr-1 hidden items-center gap-1.5 text-[11px] text-muted-foreground xl:flex">
          <Clock weight="fill" className="size-3.5 text-subtle-foreground" />
          同步于 3 分钟前
        </span>

        {members.length > 0 ? (
          <Link
            href="/members"
            className="mr-1 hidden items-center sm:flex"
            aria-label="查看成员"
          >
            <AvatarStack
              members={members.map((m) => ({
                id: m.id,
                name: m.name,
                avatar: m.avatar,
              }))}
              max={4}
              size="size-6"
            />
            <span className="ml-1.5 inline-flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground ring-2 ring-background">
              +{Math.max(0, 12 - 4)}
            </span>
          </Link>
        ) : (
          <Skeleton className="mr-1 hidden h-6 w-24 rounded-full sm:block" />
        )}

        <Button
          variant="outline"
          size="sm"
          className="hidden h-7 gap-1.5 px-2.5 text-xs md:inline-flex"
          nativeButton={false}
          render={<Link href="/members" />}
        >
          <UserPlus weight="fill" className="size-3.5" />
          邀请
        </Button>

        <CommandSearch />
        <ThemeToggle />

        <Button
          variant="ghost"
          size="icon-sm"
          className="relative size-8 text-muted-foreground hover:text-foreground"
          aria-label="通知"
          nativeButton={false}
          render={<Link href="/inbox" />}
        >
          <Bell weight="fill" className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-red" />
        </Button>
      </div>
    </header>
  );
}
