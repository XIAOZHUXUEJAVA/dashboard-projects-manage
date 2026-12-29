import {
  CalendarBlank,
  ChartLine,
  Folder,
  Gear,
  House,
  Kanban,
  ListChecks,
  Tray,
  Users,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

export const brand = {
  name: "Nova",
  workspace: "Nova HQ",
  plan: "团队版",
  tagline: "工作台",
};

export type NavItem = {
  title: string;
  href: string;
  icon: Icon;
  badge?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const primaryNav: NavItem[] = [
  { title: "概览", href: "/", icon: House },
  { title: "收件箱", href: "/inbox", icon: Tray, badge: "6" },
];

export const navGroups: NavGroup[] = [
  {
    label: "工作空间",
    items: [
      { title: "项目", href: "/projects", icon: Folder },
      { title: "问题", href: "/issues", icon: ListChecks },
      { title: "看板", href: "/board", icon: Kanban },
      { title: "时间线", href: "/timeline", icon: ChartLine },
      { title: "日历", href: "/calendar", icon: CalendarBlank },
    ],
  },
  {
    label: "人员",
    items: [
      { title: "成员", href: "/members", icon: UsersThree },
      { title: "用户管理", href: "/users", icon: Users },
    ],
  },
];

export const footerNav: NavItem[] = [
  { title: "设置", href: "/settings", icon: Gear },
];

export const allNavItems: NavItem[] = [
  ...primaryNav,
  ...navGroups.flatMap((group) => group.items),
  ...footerNav,
];

export function isNavActive(href: string, pathname: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function getNavTitle(pathname: string): string | undefined {
  let matched: NavItem | undefined;
  for (const item of allNavItems) {
    if (isNavActive(item.href, pathname)) {
      if (!matched || item.href.length > matched.href.length) {
        matched = item;
      }
    }
  }
  return matched?.title;
}
