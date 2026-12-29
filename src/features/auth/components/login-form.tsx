"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CommandIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { brand } from "@/config/nav";
import { ApiError } from "@/lib/api-client";
import { loginInputSchema, type LoginInput } from "../schema";
import { useLoginMutation } from "../queries";

export function LoginForm() {
  const router = useRouter();
  const login = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: "", password: "" },
  });
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    try {
      await login.mutateAsync(values);
      const next = new URLSearchParams(window.location.search).get("next");
      const target =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.replace(target);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) {
          for (const [field, message] of Object.entries(error.fields)) {
            setError(field as keyof LoginInput, { message });
          }
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("登录失败，请稍后重试");
      }
    }
  }

  const pending = isSubmitting || login.isPending;

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
            <CommandIcon className="size-4" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-semibold">{brand.name}</div>
            <div className="text-xs text-muted-foreground">{brand.tagline}</div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6">
          <h1 className="text-xl font-semibold tracking-tight">登录工作台</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            使用你的账号继续访问。
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-5 grid gap-4"
            noValidate
          >
            <div className="grid gap-1.5">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                type="password"
                placeholder="至少 6 位"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            {formError && (
              <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {formError}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "登录中…" : "登录"}
            </Button>
          </form>

          <div className="mt-4 rounded-xl bg-muted px-3 py-2.5 text-xs text-muted-foreground">
            演示账号：admin@example.com / 123456
            <button
              type="button"
              className="ml-2 font-medium text-primary hover:underline"
              onClick={() => {
                setValue("email", "admin@example.com", { shouldValidate: true });
                setValue("password", "123456", { shouldValidate: true });
              }}
            >
              填入
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
