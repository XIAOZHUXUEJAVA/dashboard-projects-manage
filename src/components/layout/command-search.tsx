"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { allNavItems, navGroups, primaryNav } from "@/config/nav";

export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = [
    { label: "工作台", items: primaryNav },
    ...navGroups,
    { label: "系统", items: allNavItems.slice(-1) },
  ];

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 justify-center rounded-xl px-0 text-muted-foreground hover:text-foreground lg:w-40 lg:justify-start lg:px-2.5"
        onClick={() => setOpen(true)}
        aria-label="搜索页面"
      >
        <MagnifyingGlass className="size-4" />
        <span className="hidden text-xs lg:inline">搜索页面…</span>
        <kbd className="ml-auto hidden rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground lg:inline">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="搜索"
        description="快速跳转到页面"
      >
        <CommandInput placeholder="搜索页面…" />
        <CommandList>
          <CommandEmpty>没有找到结果</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup key={group.label} heading={group.label}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.title}
                  onSelect={() => {
                    setOpen(false);
                    router.push(item.href);
                  }}
                >
                  <item.icon className="size-4" />
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
