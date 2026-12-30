"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CaretUpDown, Gear, SignOut, UsersThree } from "@phosphor-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { useLogoutMutation, useMeQuery } from "@/features/auth/queries";
import { getErrorMessage } from "@/lib/errors";

export function NavUser() {
  const { isMobile } = useSidebar();
  const router = useRouter();
  const { data: user, isPending } = useMeQuery();
  const logout = useLogoutMutation();

  if (isPending || !user) {
    return (
      <div className="px-0 pb-1 group-data-[collapsible=icon]:px-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" disabled>
              <Skeleton className="size-7 shrink-0 rounded-full" />
              <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-2.5 w-24" />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </div>
    );
  }

  return (
    <div className="px-0 pb-1 group-data-[collapsible=icon]:px-0">
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="h-auto gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-sidebar-foreground/5 aria-expanded:bg-sidebar-foreground/5"
                />
              }
            >
              <PersonAvatar
                name={user.name}
                src={user.avatar}
                online
                className="size-7"
              />
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-[13px] font-medium">
                  {user.name}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <CaretUpDown className="ml-auto size-3.5 text-subtle-foreground group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-56"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={6}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2.5 px-1 py-1.5 text-left">
                    <PersonAvatar
                      name={user.name}
                      src={user.avatar}
                      online
                      className="size-8"
                    />
                    <div className="grid flex-1 leading-tight">
                      <span className="truncate text-[13px] font-medium">
                        {user.name}
                      </span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {user.role} · {user.city}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/settings")}>
                <Gear weight="fill" />
                设置
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/members" />}>
                <UsersThree weight="fill" />
                成员列表
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={logout.isPending}
                onClick={() => {
                  logout.mutate(undefined, {
                    onError: (error) =>
                      toast.error(getErrorMessage(error, "退出失败，请稍后重试")),
                  });
                }}
              >
                <SignOut weight="fill" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  );
}
