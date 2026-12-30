"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  useDeleteUserMutation,
  useUsersQuery,
} from "../queries";
import { UserFormDialog } from "./user-form-dialog";

const PAGE_SIZE = 10;

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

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
    <div className="page-blocks mx-auto w-full max-w-[1200px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <PageHeader
        title="用户管理"
        description="管理后台用户账号，支持搜索、分页和增删改。"
        actions={
          <Button size="sm" className="h-8 gap-1.5 px-3 text-xs" onClick={openCreateDialog}>
            <PlusIcon />
            新增用户
          </Button>
        }
      />

      <div className="flex flex-col overflow-hidden rounded-2xl border bg-card">
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-subtle-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="搜索姓名或邮箱…"
              className="h-8 border bg-muted/40 pl-9 text-xs"
            />
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto"
            aria-label="刷新"
            onClick={() => void refetch()}
          >
            <RefreshCwIcon className={isFetching ? "animate-spin" : undefined} />
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">姓名</TableHead>
                <TableHead>邮箱</TableHead>
                <TableHead className="hidden sm:table-cell">创建日期</TableHead>
                <TableHead className="pr-4 text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <AnimatePresence mode="wait" initial={false}>
              <motion.tbody
                key={resultKey}
                data-slot="table-body"
                className="[&_tr:last-child]:border-0"
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: -2,
                  transition: { duration: reduceMotion ? 0 : 0.1 },
                }}
                transition={{
                  type: "tween",
                  duration: reduceMotion ? 0 : 0.2,
                  ease: EASE_OUT_SOFT,
                }}
              >
              {isPending ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="size-7 shrink-0 rounded-full" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="pr-4">
                      <Skeleton className="ml-auto h-4 w-14" />
                    </TableCell>
                  </TableRow>
                ))
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <ErrorState onRetry={() => void refetch()} />
                  </TableCell>
                </TableRow>
              ) : !data || data.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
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
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={user.name} />
                        <span className="text-sm font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground tabular-nums sm:table-cell">
                      {user.createdAt.slice(0, 10)}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`编辑 ${user.name}`}
                          onClick={() => openEditDialog(user)}
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:text-destructive"
                          aria-label={`删除 ${user.name}`}
                          onClick={() => setDeletingUser(user)}
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
              </motion.tbody>
            </AnimatePresence>
          </Table>
        </div>

        <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
          <span className="tabular-nums">
            第 {data?.page ?? page} / {totalPages} 页 · 共 {data?.total ?? 0} 位用户
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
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
