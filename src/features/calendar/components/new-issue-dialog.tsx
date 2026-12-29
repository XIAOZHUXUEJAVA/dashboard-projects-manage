"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CaretDown } from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMembersQuery } from "@/features/members/queries";
import { useProjectsQuery } from "@/features/projects/queries";
import { ApiError } from "@/lib/api-client";
import {
  issueInputSchema,
  type CalendarIssue,
  type IssueInput,
} from "../schema";
import { useCreateIssueMutation } from "../queries";

const selectClass =
  "h-9 w-full appearance-none rounded-xl border border-input bg-card px-3 pr-8 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

export function NewIssueDialog({
  open,
  onOpenChange,
  defaultDueDate,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDueDate: string;
  onCreated?: (issue: CalendarIssue) => void;
}) {
  const createIssue = useCreateIssueMutation();
  const { data: projectsData } = useProjectsQuery();
  const { data: membersData } = useMembersQuery();
  const projects = projectsData?.items ?? [];
  const members = membersData?.items ?? [];
  const projectItems = projectsData?.items;
  const memberItems = membersData?.items;

  const form = useForm<IssueInput>({
    resolver: zodResolver(issueInputSchema),
    defaultValues: {
      title: "",
      projectId: "",
      dueDate: defaultDueDate,
      assigneeId: "",
      priority: "medium",
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (open) {
      reset({
        title: "",
        projectId: projectItems?.[0]?.id ?? "",
        dueDate: defaultDueDate,
        assigneeId: memberItems?.[0]?.id ?? "",
        priority: "medium",
      });
    }
  }, [open, reset, defaultDueDate, projectItems, memberItems]);

  async function onSubmit(values: IssueInput) {
    try {
      const issue = await createIssue.mutateAsync(values);
      toast.success("问题已创建");
      onOpenChange(false);
      onCreated?.(issue);
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof IssueInput, { message });
        }
      } else if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("创建失败，请稍后重试");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 rounded-3xl p-5 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>新建问题</DialogTitle>
          <DialogDescription>
            填写问题信息并设置到期日，它会出现在对应的日历日期上。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="issue-title">问题标题</Label>
            <Input
              id="issue-title"
              placeholder="例如：修复离线队列重试失败"
              aria-invalid={Boolean(errors.title)}
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="issue-project">所属项目</Label>
              <div className="relative">
                <select
                  id="issue-project"
                  className={selectClass}
                  aria-invalid={Boolean(errors.projectId)}
                  {...register("projectId")}
                >
                  <option value="">选择项目</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.code} · {project.name}
                    </option>
                  ))}
                </select>
                <CaretDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground" />
              </div>
              {errors.projectId && (
                <p className="text-xs text-destructive">
                  {errors.projectId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="issue-assignee">负责人</Label>
              <div className="relative">
                <select
                  id="issue-assignee"
                  className={selectClass}
                  aria-invalid={Boolean(errors.assigneeId)}
                  {...register("assigneeId")}
                >
                  <option value="">选择负责人</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} · {member.role}
                    </option>
                  ))}
                </select>
                <CaretDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground" />
              </div>
              {errors.assigneeId && (
                <p className="text-xs text-destructive">
                  {errors.assigneeId.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="issue-priority">优先级</Label>
              <div className="relative">
                <select
                  id="issue-priority"
                  className={selectClass}
                  {...register("priority")}
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                  <option value="urgent">紧急</option>
                </select>
                <CaretDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="issue-due">到期日</Label>
              <Input
                id="issue-due"
                type="date"
                aria-invalid={Boolean(errors.dueDate)}
                {...register("dueDate")}
              />
              {errors.dueDate && (
                <p className="text-xs text-destructive">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={createIssue.isPending}>
              {createIssue.isPending ? "创建中…" : "创建问题"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
