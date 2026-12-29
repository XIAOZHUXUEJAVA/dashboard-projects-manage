"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretUpDown, Check, Command } from "@phosphor-icons/react";
import { brand, footerNav, isNavActive, navGroups, primaryNav, type NavItem } from "@/config/nav";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSummaryQuery } from "@/features/dashboard/queries";
import { NavUser } from "./nav-user";

function NavMenuItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const active = isNavActive(item.href, pathname);
  const Icon = item.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={item.title}
        render={<Link href={item.href} />}
        className="h-8 gap-2.5 rounded-xl px-2.5 text-[13px] text-sidebar-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:shadow-tile [&>svg]:size-4 [&>svg]:text-subtle-foreground data-active:[&>svg]:text-foreground"
      >
        <Icon weight={active ? "fill" : "regular"} />
        <span>{item.title}</span>
        {item.badge ? (
          <span className="ml-auto inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-tone-red px-1 text-[10px] font-semibold text-tone-red-foreground tabular-nums">
            {item.badge}
          </span>
        ) : null}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function SprintCard() {
  const { data } = useSummaryQuery();
  const sprint = data?.sprint;
  const segments = 16;
  const filled = sprint ? Math.round((sprint.percent / 100) * segments) : 0;

  return (
    <Link
      href="/board"
      className="group mx-1.5 mb-1.5 block rounded-xl bg-sidebar-accent p-2.5 shadow-tile transition-colors hover:bg-sidebar-accent/80 group-data-[collapsible=icon]:hidden"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-sidebar-accent-foreground">
          {sprint?.name ?? "Sprint 24"}
        </span>
        <span className="text-[11px] text-subtle-foreground">
          {sprint ? `还剩 ${sprint.daysLeft} 天` : "还剩 6 天"}
        </span>
      </div>
      <div className="mt-2 flex gap-0.5">
        {Array.from({ length: segments }).map((_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${
              index < filled ? "bg-brand" : "bg-track"
            }`}
          />
        ))}
      </div>
      <div className="mt-2 text-[11px] text-muted-foreground">
        {sprint
          ? `${sprint.done} / ${sprint.total} 点 · ${sprint.range}`
          : "27 / 40 点 · 12月1日 – 12月12日"}
      </div>
    </Link>
  );
}

export function AppSidebar() {
  return (
    <Sidebar variant="inset" collapsible="icon" className="py-2">
      <SidebarHeader className="px-2 pt-1 pb-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="h-auto gap-2.5 rounded-xl px-2 py-1.5 hover:bg-sidebar-accent data-open:bg-sidebar-accent"
                  />
                }
              >
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
                  <Command weight="fill" className="size-4" />
                  <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-red ring-2 ring-sidebar" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-[13px] font-semibold">
                    {brand.workspace}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {brand.plan}
                  </span>
                </div>
                <CaretUpDown className="ml-auto size-3.5 text-subtle-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-52">
                <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                  工作区
                </DropdownMenuLabel>
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <div className="flex size-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
                      <Command weight="fill" className="size-3" />
                    </div>
                    <span className="flex-1">{brand.workspace}</span>
                    <Check className="size-4 text-muted-foreground" />
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/settings" />}>
                  工作区设置
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        <SidebarGroup className="py-1.5">
          <SidebarMenu className="gap-0.5">
            {primaryNav.map((item) => (
              <NavMenuItem key={item.href} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroup>

        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-1.5">
            <SidebarGroupLabel className="h-7 px-2.5 text-[11px] font-medium text-subtle-foreground">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => (
                  <NavMenuItem key={item.href} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup className="mt-auto py-1.5">
          <SidebarMenu className="gap-0.5">
            {footerNav.map((item) => (
              <NavMenuItem key={item.href} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 p-0">
        <SprintCard />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
