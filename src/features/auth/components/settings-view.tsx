"use client";

import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  CheckIcon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react";
import { PAGE_SHELL } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { useMounted } from "@/lib/use-mounted";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionCard } from "@/components/shared/section-card";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { getErrorMessage } from "@/lib/errors";
import { useLogoutMutation, useMeQuery } from "../queries";

const themeOptions = [
  { value: "light", label: "浅色", icon: SunIcon },
  { value: "dark", label: "深色", icon: MoonIcon },
  { value: "system", label: "跟随系统", icon: MonitorIcon },
];

export function SettingsView() {
  const { data: user, isPending } = useMeQuery();
  const { theme, setTheme } = useTheme();
  const logout = useLogoutMutation();
  const mounted = useMounted();

  return (
    <div className={cn(PAGE_SHELL, "max-w-3xl")}>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">设置</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          管理个人资料和界面偏好。
        </p>
      </div>

      <SectionCard title="个人资料" description="当前登录账号信息">
        {isPending || !mounted ? (
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
        ) : user ? (
          <div className="flex flex-wrap items-center gap-4">
            <PersonAvatar
              name={user.name}
              src={user.avatar}
              className="size-12 text-base"
              tone="lavender"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{user.name}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
            <dl className="grid w-full gap-2 text-sm sm:w-auto sm:grid-cols-2 sm:gap-x-8">
              <div>
                <dt className="text-xs text-muted-foreground">账号 ID</dt>
                <dd className="font-mono text-xs">{user.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">注册日期</dt>
                <dd className="text-xs tabular-nums">
                  {user.createdAt.slice(0, 10)}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">未获取到用户信息</p>
        )}
      </SectionCard>

      <SectionCard title="外观" description="选择浅色、深色或跟随系统">
        <div className="grid gap-2 sm:grid-cols-3">
          {themeOptions.map((option) => {
            const active = mounted && theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition-colors hover:bg-muted/60",
                  active && "border-primary bg-primary/5"
                )}
              >
                <option.icon
                  className={cn(
                    "size-4",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span className="flex-1 font-medium">{option.label}</span>
                {active && <CheckIcon className="size-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="会话" description="退出当前账号">
        <div>
          <Button
            variant="outline"
            disabled={logout.isPending}
            onClick={() =>
              logout.mutate(undefined, {
                onError: (error) =>
                  toast.error(getErrorMessage(error, "退出失败，请稍后重试")),
              })
            }
          >
            <LogOutIcon />
            退出登录
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
