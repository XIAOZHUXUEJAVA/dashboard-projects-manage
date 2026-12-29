"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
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
import { ApiError } from "@/lib/api-client";
import { userInputSchema, type User, type UserInput } from "../schema";
import { useCreateUserMutation, useUpdateUserMutation } from "../queries";

export function UserFormDialog({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
}) {
  const createUser = useCreateUserMutation();
  const updateUser = useUpdateUserMutation();
  const isEdit = Boolean(user);
  const pending = createUser.isPending || updateUser.isPending;

  const form = useForm<UserInput>({
    resolver: zodResolver(userInputSchema),
    defaultValues: { name: "", email: "" },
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
      reset(user ? { name: user.name, email: user.email } : { name: "", email: "" });
    }
  }, [open, user, reset]);

  async function onSubmit(values: UserInput) {
    try {
      if (user) {
        await updateUser.mutateAsync({ id: user.id, input: values });
        toast.success("用户已更新");
      } else {
        await createUser.mutateAsync(values);
        toast.success("用户已创建");
      }
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof UserInput, { message });
        }
      } else if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("保存失败，请稍后重试");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑用户" : "新增用户"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "修改用户的基本信息。" : "填写姓名和邮箱创建新用户。"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor="user-name">姓名</Label>
            <Input
              id="user-name"
              placeholder="例如：张三"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="user-email">邮箱</Label>
            <Input
              id="user-email"
              type="email"
              placeholder="name@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "保存中…" : isEdit ? "保存修改" : "创建用户"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
