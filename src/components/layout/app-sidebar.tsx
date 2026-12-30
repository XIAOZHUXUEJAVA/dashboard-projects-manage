"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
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
        className="h-auto gap-[10px] rounded-xl px-[11px] py-[9px] text-[13px] text-sidebar-foreground transition-[background-color,color,transform] duration-200 data-active:delay-150 hover:bg-sidebar-foreground/5 hover:text-sidebar-foreground data-active:bg-transparent data-active:font-medium data-active:text-primary-foreground data-active:hover:bg-transparent data-active:active:bg-transparent data-active:hover:text-primary-foreground data-active:active:text-primary-foreground [&>svg]:size-3.5 [&>svg]:text-subtle-foreground data-active:[&>svg]:text-primary-foreground"
      >
        <Icon
          weight="regular"
          className="transition-transform duration-300 ease-[var(--ease-out-soft)] group-data-[active]/menu-button:scale-110 group-data-[active]/menu-button:delay-150"
        />
        <span>{item.title}</span>
        {item.badge ? (
          <span className="ml-auto inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-sidebar-foreground/5 px-[7px] text-[11px] font-normal text-muted-foreground tabular-nums group-data-[active]/menu-button:bg-primary-foreground/15 group-data-[active]/menu-button:text-primary-foreground group-data-[collapsible=icon]:hidden">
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
      className="group mx-0 mb-1 block rounded-xl bg-sidebar-accent p-2.5 shadow-tile transition-colors hover:bg-sidebar-accent/80 group-data-[collapsible=icon]:hidden"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-sidebar-accent-foreground">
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
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const navRef = useRef<HTMLDivElement>(null);
  const measuredPath = useRef<string | null>(null);
  const [pill, setPill] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    instant: boolean;
  } | null>(null);

  useLayoutEffect(() => {
    const container = navRef.current;
    if (!container) return;

    const measure = () => {
      const active = container.querySelector<HTMLElement>(
        '[data-slot="sidebar-menu-button"][data-active]'
      );
      if (!active) {
        setPill(null);
        return;
      }
      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const pathChanged = measuredPath.current !== pathname;
      measuredPath.current = pathname;
      const next = {
        top: activeRect.top - containerRect.top,
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
        height: activeRect.height,
      };
      setPill((prev) => {
        if (
          prev &&
          prev.top === next.top &&
          prev.left === next.left &&
          prev.width === next.width &&
          prev.height === next.height
        ) {
          return prev;
        }
        return { ...next, instant: !pathChanged };
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    const active = container.querySelector<HTMLElement>(
      '[data-slot="sidebar-menu-button"][data-active]'
    );
    if (active) observer.observe(active);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <Sidebar variant="inset" collapsible="icon" className="py-2">
      <SidebarHeader className="px-[10px] pt-1.5 pb-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="h-auto gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-sidebar-foreground/5 data-open:bg-sidebar-foreground/5"
                  />
                }
              >
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
                  <Command weight="fill" className="size-4" />
                  <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-red ring-2 ring-sidebar" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-[15px] font-medium">
                    {brand.workspace}
                  </span>
                  <span className="truncate text-[11px] text-subtle-foreground">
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

      <SidebarContent className="gap-0 px-[10px] pb-2">
        <div
          ref={navRef}
          className="relative isolate flex min-h-0 flex-1 flex-col gap-0"
        >
          {pill ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 -z-10 rounded-xl bg-primary shadow-tile"
              initial={false}
              animate={{
                x: pill.left,
                y: pill.top,
                width: pill.width,
                height: pill.height,
              }}
              transition={
                pill.instant || reduceMotion
                  ? { duration: 0 }
                  : { type: "tween", duration: 0.42, ease: [0.4, 0, 0.2, 1] }
              }
            />
          ) : null}
        <SidebarGroup className="p-0 pt-4">
          <SidebarMenu className="gap-[3px]">
            {primaryNav.map((item) => (
              <NavMenuItem key={item.href} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroup>

        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0 pt-5">
            <SidebarGroupLabel className="h-auto px-[11px] pb-1.5 text-[11px] font-medium text-subtle-foreground">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-[3px]">
                {group.items.map((item) => (
                  <NavMenuItem key={item.href} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup className="mt-auto p-0 pt-5">
          <SidebarMenu className="gap-[3px]">
            {footerNav.map((item) => (
              <NavMenuItem key={item.href} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroup>
        </div>
      </SidebarContent>

      <SidebarFooter className="gap-1 px-[10px] pt-0 pb-2.5">
        <SprintCard />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
