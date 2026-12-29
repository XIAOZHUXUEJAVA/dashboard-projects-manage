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
import { Textarea } from "@/components/ui/textarea";
import { useMembersQuery } from "@/features/members/queries";
import { ApiError } from "@/lib/api-client";
import { projectInputSchema, type ProjectInput } from "../schema";
import { useCreateProjectMutation } from "../queries";

const selectClass =
  "h-9 w-full appearance-none rounded-xl border border-input bg-card px-3 pr-8 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createProject = useCreateProjectMutation();
  const { data: membersData } = useMembersQuery();
  const members = membersData?.items ?? [];
  const memberItems = membersData?.items;

  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectInputSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
      leadId: "",
      priority: "medium",
      targetDate: "",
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
        code: "",
        name: "",
        description: "",
        leadId: memberItems?.[0]?.id ?? "",
        priority: "medium",
        targetDate: "2027-02-28",
      });
    }
  }, [open, reset, memberItems]);

  async function onSubmit(values: ProjectInput) {
    try {
      await createProject.mutateAsync(values);
      toast.success("项目已创建");
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof ProjectInput, { message });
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
          <DialogTitle>新建项目</DialogTitle>
          <DialogDescription>
            填写基本信息，稍后可以在项目中补充问题与成员。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-[7rem_1fr] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="project-code">项目代号</Label>
              <Input
                id="project-code"
                placeholder="如 ORB"
                maxLength={4}
                aria-invalid={Boolean(errors.code)}
                {...register("code")}
              />
              {errors.code && (
                <p className="text-xs text-destructive">{errors.code.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="project-name">项目名称</Label>
              <Input
                id="project-name"
                placeholder="例如：搜索体验升级"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-description">一句话描述</Label>
            <Textarea
              id="project-description"
              rows={2}
              placeholder="这个项目要解决什么问题？"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="project-lead">负责人</Label>
              <div className="relative">
                <select
                  id="project-lead"
                  className={selectClass}
                  aria-invalid={Boolean(errors.leadId)}
                  {...register("leadId")}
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
              {errors.leadId && (
                <p className="text-xs text-destructive">
                  {errors.leadId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-priority">优先级</Label>
              <div className="relative">
                <select
                  id="project-priority"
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
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-target">目标日期</Label>
            <Input
              id="project-target"
              type="date"
              aria-invalid={Boolean(errors.targetDate)}
              {...register("targetDate")}
            />
            {errors.targetDate && (
              <p className="text-xs text-destructive">
                {errors.targetDate.message}
              </p>
            )}
          </div>

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={createProject.isPending}>
              {createProject.isPending ? "创建中…" : "创建项目"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
