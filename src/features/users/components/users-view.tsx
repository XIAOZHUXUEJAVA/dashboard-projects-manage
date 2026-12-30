"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { ApiError } from "@/lib/api-client";
import type { User } from "../schema";
import { useDeleteUserMutation, useUsersQuery } from "../queries";
import { UserFormDialog } from "./user-form-dialog";

const PAGE_SIZE = 10;

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_SOFT = [0.4, 0, 1, 1] as const;

export function UsersView() {
  const reduceMotion = useReducedMotion();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const deleteUser = useDeleteUserMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isPending, isError, isFetching, refetch } = useUsersQuery({
    page,
    pageSize: PAGE_SIZE,
    q: query || undefined,
  });

  useEffect(() => {
    if (data && data.items.length === 0 && page > 1) {
      setPage((current) => current - 1);
    }
  }, [data, page]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const resultKey = data
    ? `${data.page}:${data.total}:${data.items
        .map((item) => item.id)
        .join(",")}`
    : isError
      ? "error"
      : "loading";

  function openCreateDialog() {
    setEditingUser(null);
    setFormOpen(true);
  }

  function openEditDialog(user: User) {
    setEditingUser(user);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deletingUser) return;
    try {
      await deleteUser.mutateAsync(deletingUser.id);
      toast.success("用户已删除");
      setDeletingUser(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "删除失败，请稍后重试"
      );
    }
  }

  return (
    <div className="page-blocks mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <PageHeader
        title="用户管理"
        description="管理后台用户账号，支持搜索、分页和增删改。"
        actions={
          <Button size="sm" onClick={openCreateDialog}>
            <PlusIcon />
            新增用户
          </Button>
        }
      />

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <label className="flex h-8 w-full items-center gap-2 rounded-2xl border bg-card px-2.5 sm:w-56">
              <SearchIcon className="size-3.5 shrink-0 text-subtle-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="搜索姓名或邮箱…"
                aria-label="搜索用户"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle-foreground"
              />
            </label>
          </div>

          <Button
            variant="outline"
            size="icon-sm"
            aria-label="刷新"
            onClick={() => void refetch()}
          >
            <RefreshCwIcon className={isFetching ? "animate-spin" : undefined} />
          </Button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={resultKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: -4,
              transition: {
                duration: reduceMotion ? 0 : 0.12,
                ease: EASE_IN_SOFT,
              },
            }}
            transition={{
              type: "tween",
              duration: reduceMotion ? 0 : 0.22,
              ease: EASE_OUT_SOFT,
            }}
            className="min-w-0"
          >
            <div className="min-w-0 overflow-x-auto rounded-2xl border bg-card scrollbar-thin">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2.5 pr-3 pl-4 font-medium">成员</th>
                    <th className="px-3 font-medium">创建日期</th>
                    <th className="w-12 pr-3" />
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {isPending ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index} className="h-14 border-b last:border-0">
                        <td className="py-2 pr-3 pl-4">
                          <div className="flex items-center gap-2.5">
                            <Skeleton className="size-8 shrink-0 rounded-full" />
                            <div className="space-y-1.5">
                              <Skeleton className="h-3.5 w-24" />
                              <Skeleton className="h-3 w-36" />
                            </div>
                          </div>
                        </td>
                        <td className="px-3">
                          <Skeleton className="h-4 w-24" />
                        </td>
                        <td className="pr-3">
                          <Skeleton className="ml-auto size-7" />
                        </td>
                      </tr>
                    ))
                  ) : isError ? (
                    <tr>
                      <td colSpan={3}>
                        <ErrorState onRetry={() => void refetch()} />
                      </td>
                    </tr>
                  ) : !data || data.items.length === 0 ? (
                    <tr>
                      <td colSpan={3}>
                        <EmptyState
                          icon={UsersIcon}
                          title="没有找到用户"
                          description={
                            query
                              ? `没有匹配「${query}」的用户`
                              : "还没有任何用户，点击右上角新增。"
                          }
                          action={
                            !query ? (
                              <Button size="sm" onClick={openCreateDialog}>
                                <PlusIcon />
                                新增用户
                              </Button>
                            ) : undefined
                          }
                        />
                      </td>
                    </tr>
                  ) : (
                    data.items.map((user) => (
                      <tr
                        key={user.id}
                        className="group/row h-14 border-b transition duration-200 ease-[var(--ease-out-soft)] last:border-0 hover:bg-muted/50 motion-reduce:transition-none"
                      >
                        <td className="min-w-0 py-2 pr-3 pl-4">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={user.name} className="size-8" />
                            <div className="min-w-0">
                              <div className="truncate font-medium">
                                {user.name}
                              </div>
                              <div className="truncate text-xs text-muted-foreground">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="min-w-0 px-3 text-xs whitespace-nowrap tabular-nums">
                          <div>{user.createdAt.slice(0, 10)}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {user.createdAt.slice(11, 16)} · UTC
                          </div>
                        </td>
                        <td className="pr-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              aria-label={`${user.name} 的操作`}
                              className="inline-flex size-7 items-center justify-center rounded-xl text-muted-foreground transition duration-200 ease-[var(--ease-out-soft)] outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 group-hover/row:bg-muted group-hover/row:text-foreground active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              <MoreHorizontalIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="min-w-36 p-1"
                            >
                              <DropdownMenuItem
                                onClick={() => openEditDialog(user)}
                                className="h-8 gap-2 px-2.5 text-xs"
                              >
                                <PencilIcon />
                                编辑
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setDeletingUser(user)}
                                className="h-8 gap-2 px-2.5 text-xs"
                              >
                                <Trash2Icon />
                                删除
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
          <span className="tabular-nums">
            第 {data?.page ?? page} / {totalPages} 页 · 显示{" "}
            {data?.items.length ?? 0} / {data?.total ?? 0} 位用户
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      </div>

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editingUser}
      />

      <AlertDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open) setDeletingUser(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除用户</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除「{deletingUser?.name}」吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteUser.isPending}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteUser.isPending}
              onClick={() => void confirmDelete()}
            >
              {deleteUser.isPending ? "删除中…" : "删除"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
