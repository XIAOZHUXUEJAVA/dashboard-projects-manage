"use client";

import { useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { SectionCard } from "@/components/shared/section-card";
import { MemberAvatar } from "@/components/shared/member-avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Task } from "../schema";

export function MyDay({ tasks }: { tasks: Task[] }) {
  const [items, setItems] = useState<Task[]>(tasks);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const doneCount = items.filter((item) => item.done).length;

  function toggle(id: string, checked: boolean) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, done: checked } : item))
    );
  }

  function addTask() {
    const title = draft.trim();
    if (!title) {
      setAdding(false);
      return;
    }
    setItems((current) => [
      ...current,
      {
        id: `t_new_${Date.now()}`,
        title,
        code: "今天",
        project: "个人任务",
        ownerName: "陈默",
        ownerAvatar: "/avatars/maya.svg",
        time: "待安排",
        done: false,
      },
    ]);
    setDraft("");
    setAdding(false);
  }

  return (
    <SectionCard
      title="我的一天"
      description={`${doneCount} / ${items.length} 已完成`}
      action={
        <button
          type="button"
          onClick={() => setAdding((current) => !current)}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="添加任务"
        >
          <Plus weight="bold" className="size-3.5" />
        </button>
      }
    >
      {adding ? (
        <Input
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") addTask();
            if (event.key === "Escape") {
              setDraft("");
              setAdding(false);
            }
          }}
          onBlur={addTask}
          placeholder="输入任务标题，回车添加"
          className="mb-2 h-8 rounded-xl text-xs"
        />
      ) : null}
      <ul className="mt-1 flex-1 space-y-0.5">
        {items.map((task) => (
          <li
            key={task.id}
            className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/60"
          >
            <Checkbox
              checked={task.done}
              onCheckedChange={(checked) => toggle(task.id, checked === true)}
              aria-label={`完成任务：${task.title}`}
            />
            <div className="min-w-0 flex-1">
              <div
                className={cn(
                  "truncate text-sm font-medium",
                  task.done && "text-muted-foreground line-through"
                )}
              >
                {task.title}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="font-mono text-[10px] text-subtle-foreground">
                  {task.code}
                </span>
                <span>·</span>
                <MemberAvatar
                  name={task.ownerName}
                  src={task.ownerAvatar}
                  className="size-3.5"
                />
                <span className="truncate">{task.ownerName}</span>
              </div>
            </div>
            <span
              className={cn(
                "shrink-0 text-[11px] text-muted-foreground tabular-nums",
                task.done && "text-success"
              )}
            >
              {task.time}
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
