import type { CalendarIssue, Meeting } from "@/features/calendar/schema";
import { toDateKey } from "@/lib/date";
import {
  hoursPoints,
  issueTemplates,
  meetingTemplates,
  members,
  projects,
  state,
  tasks,
} from "./data";

function dateKeyWithOffset(offset: number) {
  const now = new Date();
  return toDateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  );
}

export function buildCalendarData() {
  const meetings: Meeting[] = meetingTemplates.map((meeting, index) => ({
    id: `cm_${index + 1}`,
    title: meeting.title,
    date: dateKeyWithOffset(meeting.offset),
    start: meeting.start,
    end: meeting.end,
    location: meeting.location,
    memberIds: meeting.memberIds,
  }));
  const issues: CalendarIssue[] = [];
  issueTemplates.forEach((template, index) => {
    const project = projects.find((item) => item.id === template.projectId);
    if (!project) return;
    issues.push({
      id: `ci_${index + 1}`,
      code: `${project.code}-${String(template.num).padStart(3, "0")}`,
      title: template.title,
      dueDate: dateKeyWithOffset(template.offset),
      projectId: project.id,
      projectCode: project.code,
      projectName: project.name,
      projectSlug: project.slug,
      tone: project.tone,
      priority: template.priority,
      done: Boolean(template.done),
      assigneeId: template.assigneeId,
    });
  });
  return { meetings, issues: [...issues, ...state.createdIssues] };
}

export function buildSummary() {
  return {
    greetingStats: { updates: 6, dueToday: 2 },
    metrics: [
      { key: "activeProjects", label: "活跃项目", hint: "覆盖 4 个团队", value: projects.filter((p) => p.status === "active").length + 1, delta: "+2", deltaLabel: "本季度", tone: "dark" },
      { key: "openIssues", label: "待处理问题", hint: "等待排期", value: 108, delta: "-12", deltaLabel: "相比上周", tone: "blue" },
      { key: "inProgress", label: "进行中", hint: "正在推进", value: 24, delta: "+5", deltaLabel: "相比上周", tone: "amber" },
      { key: "completed", label: "本周完成", hint: "已关闭", value: 37, delta: "+18%", deltaLabel: "相比上周", tone: "violet" },
    ],
    timeline: {
      today: [
        {
          id: "tr_1", group: "入职引导",
          items: [
            { id: "ti_1", title: "模板选择器评审", progress: 60, left: 3.125, width: 31.25, tone: "lavender", memberIds: ["m_3", "m_1", "m_4"], href: "/projects/atlas-onboarding" },
          ],
        },
        {
          id: "tr_2", group: "移动应用",
          items: [
            { id: "ti_2", title: "离线重试修复", progress: 50, left: 12.5, width: 31.25, tone: "sky", memberIds: ["m_6", "m_7"], href: "/projects/mobile-app-v2" },
            { id: "ti_3", title: "发布分流", progress: 0, left: 71.875, width: 25, tone: "sky", memberIds: ["m_2"], href: "/projects/mobile-app-v2" },
          ],
        },
        {
          id: "tr_3", group: "设计系统",
          items: [
            { id: "ti_4", title: "焦点态审查", progress: 40, left: 31.25, width: 28.125, tone: "peach", memberIds: ["m_3", "m_11"], href: "/projects/design-system" },
          ],
        },
        {
          id: "tr_4", group: "会议",
          items: [
            { id: "ti_5", title: "每日站会", progress: 100, left: 0, width: 15.625, tone: "mint", memberIds: ["m_1", "m_2", "m_8"], href: "/calendar" },
            { id: "ti_6", title: "发布周预演", progress: 0, left: 46.875, width: 31.25, tone: "mint", memberIds: ["m_9", "m_10"], href: "/calendar" },
          ],
        },
      ],
      week: [
        {
          id: "wr_1", group: "入职引导",
          items: [
            { id: "wi_1", title: "引导流程走查", progress: 80, left: 0, width: 28, tone: "lavender", memberIds: ["m_1", "m_5"], href: "/projects/atlas-onboarding" },
          ],
        },
        {
          id: "wr_2", group: "移动应用",
          items: [
            { id: "wi_2", title: "离线队列联调", progress: 70, left: 22, width: 38, tone: "sky", memberIds: ["m_6", "m_7", "m_2"], href: "/projects/mobile-app-v2" },
          ],
        },
        {
          id: "wr_3", group: "设计系统",
          items: [
            { id: "wi_3", title: "令牌发布", progress: 100, left: 55, width: 35, tone: "peach", memberIds: ["m_3", "m_11"], href: "/projects/design-system" },
          ],
        },
        {
          id: "wr_4", group: "会议",
          items: [
            { id: "wi_4", title: "Sprint 规划", progress: 0, left: 70, width: 30, tone: "mint", memberIds: ["m_1", "m_2", "m_8", "m_9"], href: "/calendar" },
          ],
        },
      ],
    },
    sprint: {
      name: "Sprint 24",
      range: "12月1日 – 12月12日",
      daysLeft: 6,
      done: 27,
      inProgress: 8,
      waiting: 5,
      total: 40,
      percent: 68,
    },
    hours: {
      totalLogged: 1970,
      totalPlanned: 1957,
      deltaPercent: 0.7,
      points: hoursPoints,
    },
    team: {
      onlineCount: members.filter((m) => m.online).length,
      members: members.slice(0, 5),
    },
    focus: {
      times: ["9:00", "11:00", "13:00", "15:00"],
      days: ["周一", "周二", "周三", "周四", "周五"],
      cells: [
        [9, 11, 10, 8, 6],
        [11, 12, 9, 11, 7],
        [5, 7, 8, 6, 3],
        [8, 9, 11, 10, 4],
      ],
    },
    myDay: tasks,
    meetings: [
      { id: "mt_1", title: "设计评审", when: "今天 · 11:00 – 11:45", startsIn: "32 分钟后", memberIds: ["m_3", "m_11", "m_4", "m_1"], accepted: 4, pending: 2 },
      { id: "mt_2", title: "移动端上线评审", when: "今天 · 14:30 – 15:00", memberIds: ["m_2", "m_6", "m_7"], accepted: 6, pending: 1 },
      { id: "mt_3", title: "Q1 路线图草稿", when: "明天 · 10:00 – 11:00", memberIds: ["m_1", "m_8", "m_2", "m_9"], accepted: 2, pending: 3 },
    ],
    projects,
    timezones: [
      { city: "旧金山", offsetHours: -8 },
      { city: "柏林", offsetHours: 1 },
      { city: "班加罗尔", offsetHours: 5.5 },
      { city: "东京", offsetHours: 9 },
    ],
  };
}
