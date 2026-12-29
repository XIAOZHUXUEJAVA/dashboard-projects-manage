import { NextResponse, type NextRequest } from "next/server";
import { loginInputSchema } from "@/features/auth/schema";
import {
  issueInputSchema,
  type CalendarIssue,
  type Meeting,
} from "@/features/calendar/schema";
import {
  projectInputSchema,
  projectStatusSchema,
  type Project,
} from "@/features/projects/schema";
import { userInputSchema } from "@/features/users/schema";

const SESSION_COOKIE = "session";
const SESSION_VALUE = "demo-session";

const DEMO_ACCOUNT = {
  id: "u_0",
  name: "陈默",
  email: "admin@example.com",
  password: "123456",
  role: "产品负责人",
  city: "旧金山",
  offsetHours: -8,
  avatar: "/avatars/maya.svg",
  createdAt: "2026-11-01T08:00:00Z",
};

type MemberRecord = {
  id: string;
  name: string;
  role: string;
  email: string;
  city: string;
  offsetHours: number;
  avatar: string;
  online: boolean;
  openIssues: number;
};

const members: MemberRecord[] = [
  { id: "m_1", name: "陈默", role: "产品负责人", email: "admin@example.com", city: "旧金山", offsetHours: -8, avatar: "/avatars/maya.svg", online: true, openIssues: 4 },
  { id: "m_2", name: "周远", role: "工程经理", email: "zhou.yuan@example.com", city: "柏林", offsetHours: 1, avatar: "/avatars/jonas.svg", online: true, openIssues: 1 },
  { id: "m_3", name: "苏晴", role: "高级产品设计师", email: "su.qing@example.com", city: "柏林", offsetHours: 1, avatar: "/avatars/amara.svg", online: true, openIssues: 3 },
  { id: "m_4", name: "林夏", role: "前端工程师", email: "lin.xia@example.com", city: "旧金山", offsetHours: -8, avatar: "/avatars/leo.svg", online: true, openIssues: 4 },
  { id: "m_5", name: "许嘉", role: "用户研究员", email: "xu.jia@example.com", city: "东京", offsetHours: 9, avatar: "/avatars/hana.svg", online: true, openIssues: 2 },
  { id: "m_6", name: "何川", role: "后端工程师", email: "he.chuan@example.com", city: "班加罗尔", offsetHours: 5.5, avatar: "/avatars/omar.svg", online: true, openIssues: 3 },
  { id: "m_7", name: "顾南", role: "移动端负责人", email: "gu.nan@example.com", city: "班加罗尔", offsetHours: 5.5, avatar: "/avatars/priya.svg", online: true, openIssues: 2 },
  { id: "m_8", name: "沈知意", role: "增长负责人", email: "shen.zhiyi@example.com", city: "柏林", offsetHours: 1, avatar: "/avatars/noah.svg", online: false, openIssues: 1 },
  { id: "m_9", name: "白露", role: "品牌设计师", email: "bai.lu@example.com", city: "东京", offsetHours: 9, avatar: "/avatars/sofia.svg", online: false, openIssues: 2 },
  { id: "m_10", name: "程野", role: "内容策划", email: "cheng.ye@example.com", city: "旧金山", offsetHours: -8, avatar: "/avatars/ethan.svg", online: false, openIssues: 1 },
  { id: "m_11", name: "温言", role: "数据分析师", email: "wen.yan@example.com", city: "柏林", offsetHours: 1, avatar: "/avatars/lina.svg", online: false, openIssues: 3 },
  { id: "m_12", name: "江屿", role: "平台工程师", email: "jiang.yu@example.com", city: "东京", offsetHours: 9, avatar: "/avatars/mateo.svg", online: false, openIssues: 1 },
];

type UserRecord = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

const users: UserRecord[] = [
  { id: "u_1", name: "林夏", email: "lin.xia@example.com", createdAt: "2026-11-03T09:12:00Z" },
  { id: "u_2", name: "周远", email: "zhou.yuan@example.com", createdAt: "2026-11-05T03:40:00Z" },
  { id: "u_3", name: "苏晴", email: "su.qing@example.com", createdAt: "2026-11-08T11:25:00Z" },
  { id: "u_4", name: "陈一鸣", email: "chen.yiming@example.com", createdAt: "2026-11-12T06:18:00Z" },
  { id: "u_5", name: "顾南", email: "gu.nan@example.com", createdAt: "2026-11-15T13:02:00Z" },
  { id: "u_6", name: "沈知意", email: "shen.zhiyi@example.com", createdAt: "2026-11-19T02:47:00Z" },
  { id: "u_7", name: "许嘉", email: "xu.jia@example.com", createdAt: "2026-11-21T08:30:00Z" },
  { id: "u_8", name: "唐果", email: "tang.guo@example.com", createdAt: "2026-11-24T10:05:00Z" },
  { id: "u_9", name: "何川", email: "he.chuan@example.com", createdAt: "2026-11-27T01:55:00Z" },
  { id: "u_10", name: "白露", email: "bai.lu@example.com", createdAt: "2026-12-01T07:20:00Z" },
  { id: "u_11", name: "江屿", email: "jiang.yu@example.com", createdAt: "2026-12-04T12:10:00Z" },
  { id: "u_12", name: "温言", email: "wen.yan@example.com", createdAt: "2026-12-08T04:35:00Z" },
  { id: "u_13", name: "宋乔", email: "song.qiao@example.com", createdAt: "2026-12-11T09:48:00Z" },
  { id: "u_14", name: "陆沉", email: "lu.chen@example.com", createdAt: "2026-12-16T14:22:00Z" },
  { id: "u_15", name: "叶澜", email: "ye.lan@example.com", createdAt: "2026-12-20T05:16:00Z" },
  { id: "u_16", name: "程野", email: "cheng.ye@example.com", createdAt: "2026-12-23T08:44:00Z" },
];

let nextUserId = 17;
let nextProjectId = 9;
let nextIssueNumber = 300;
const createdIssues: CalendarIssue[] = [];

const projects: Project[] = [
  {
    id: "p_1", code: "ATL", slug: "atlas-onboarding", name: "新员工入职引导", description: "为新工作区提供引导式设置流程",
    leadId: "m_1", progress: 64, health: "on_track", priority: "high", status: "active",
    targetDate: "2027-03-12", issuesDone: 18, issuesTotal: 28, tone: "lavender",
  },
  {
    id: "p_2", code: "MOB", slug: "mobile-app-v2", name: "移动端 2.0", description: "离线优先的 iOS 与 Android 发布",
    leadId: "m_2", progress: 42, health: "at_risk", priority: "urgent", status: "active",
    targetDate: "2027-01-23", issuesDone: 19, issuesTotal: 46, tone: "sky",
  },
  {
    id: "p_3", code: "DSN", slug: "design-system", name: "设计系统", description: "设计令牌、组件库与文档站点",
    leadId: "m_3", progress: 78, health: "on_track", priority: "medium", status: "active",
    targetDate: "2027-01-11", issuesDone: 27, issuesTotal: 34, tone: "peach",
  },
  {
    id: "p_4", code: "LCH", slug: "launch-week", name: "冬季发布周", description: "五天内的五场产品发布",
    leadId: "m_7", progress: 55, health: "on_track", priority: "high", status: "active",
    targetDate: "2027-01-12", issuesDone: 12, issuesTotal: 22, tone: "mint",
  },
  {
    id: "p_5", code: "API", slug: "api-platform", name: "开放接口 v1", description: "REST 接口、Webhook 与访问令牌",
    leadId: "m_6", progress: 31, health: "off_track", priority: "high", status: "active",
    targetDate: "2027-02-06", issuesDone: 12, issuesTotal: 38, tone: "rose",
  },
  {
    id: "p_6", code: "BIL", slug: "billing-revamp", name: "计费改造", description: "按席位计费与发票流程",
    leadId: "m_8", progress: 24, health: "at_risk", priority: "low", status: "paused",
    targetDate: "2027-01-30", issuesDone: 5, issuesTotal: 21, tone: "lavender",
  },
  {
    id: "p_7", code: "HLP", slug: "help-center", name: "帮助中心改版", description: "全新文档、搜索与视频教程",
    leadId: "m_5", progress: 100, health: "on_track", priority: "low", status: "completed",
    targetDate: "2026-12-20", issuesDone: 19, issuesTotal: 19, tone: "sky",
  },
  {
    id: "p_8", code: "INS", slug: "insights", name: "负载洞察", description: "容量与周期时间报告",
    leadId: "m_11", progress: 12, health: "on_track", priority: "medium", status: "planned",
    targetDate: "2027-04-12", issuesDone: 2, issuesTotal: 17, tone: "peach",
  },
];

const tasks = [
  { id: "t_1", title: "评审模板选择器状态", code: "ATL-118", project: "新员工入职引导", ownerName: "苏晴", ownerAvatar: "/avatars/amara.svg", time: "10:30", done: false },
  { id: "t_2", title: "确认发布主视觉", code: "LCH-036", project: "冬季发布周", ownerName: "温言", ownerAvatar: "/avatars/lina.svg", time: "12:00", done: false },
  { id: "t_3", title: "解除离线重试阻塞", code: "MOB-201", project: "移动端 2.0", ownerName: "何川", ownerAvatar: "/avatars/omar.svg", time: "已完成", done: true },
  { id: "t_4", title: "撰写入职流程更新", code: "ATL-127", project: "新员工入职引导", ownerName: "苏晴", ownerAvatar: "/avatars/amara.svg", time: "16:00", done: false },
  { id: "t_5", title: "准备可用性测试脚本", code: "ATL-130", project: "新员工入职引导", ownerName: "许嘉", ownerAvatar: "/avatars/hana.svg", time: "17:30", done: false },
];

const hoursPoints = [
  { label: "W1", actual: 152, planned: 150 },
  { label: "W2", actual: 168, planned: 160 },
  { label: "W3", actual: 174, planned: 170 },
  { label: "W4", actual: 161, planned: 165 },
  { label: "W5", actual: 180, planned: 175 },
  { label: "W6", actual: 195, planned: 185 },
  { label: "W7", actual: 187, planned: 190 },
  { label: "W8", actual: 203, planned: 195 },
  { label: "W9", actual: 176, planned: 185 },
  { label: "W10", actual: 189, planned: 190 },
  { label: "W11", actual: 198, planned: 195 },
  { label: "W12", actual: 206, planned: 200 },
];

const meetingTemplates = [
  { offset: -8, title: "月度经营会", start: "10:00", end: "11:30", location: "Room Atlas", memberIds: ["m_1", "m_2", "m_8"] },
  { offset: -6, title: "招聘面试复盘", start: "16:00", end: "16:30", location: "Room Atlas", memberIds: ["m_2", "m_1"] },
  { offset: -4, title: "设计系统周会", start: "11:00", end: "11:30", location: "Zoom", memberIds: ["m_3", "m_11"] },
  { offset: -2, title: "Sprint 24 复盘", start: "15:00", end: "15:45", location: "Google Meet", memberIds: ["m_1", "m_2", "m_3", "m_6"] },
  { offset: 0, title: "设计评审", start: "11:00", end: "11:45", location: "Google Meet", memberIds: ["m_3", "m_11", "m_4", "m_1"] },
  { offset: 0, title: "移动端上线评审", start: "14:30", end: "15:00", location: "Room Atlas", memberIds: ["m_7", "m_2", "m_6"] },
  { offset: 1, title: "Sprint 25 规划", start: "10:00", end: "11:30", location: "Room Atlas", memberIds: ["m_1", "m_2", "m_8", "m_9"] },
  { offset: 2, title: "用户访谈回放", start: "16:00", end: "16:45", location: "Zoom", memberIds: ["m_5", "m_3", "m_10"] },
  { offset: 3, title: "Webhook 设计评审", start: "13:00", end: "14:00", location: "Google Meet", memberIds: ["m_6", "m_12", "m_4"] },
  { offset: 5, title: "发布周预演", start: "15:00", end: "16:00", location: "Room Atlas", memberIds: ["m_7", "m_9", "m_10"] },
  { offset: 7, title: "Q1 路线图对齐", start: "10:00", end: "11:00", location: "Google Meet", memberIds: ["m_1", "m_8", "m_2"] },
  { offset: 9, title: "客户顾问委员会", start: "09:30", end: "10:30", location: "Google Meet", memberIds: ["m_1", "m_8", "m_5"] },
  { offset: 12, title: "冬季发布周复盘", start: "14:00", end: "15:00", location: "Room Atlas", memberIds: ["m_7", "m_9", "m_10", "m_1"] },
];

const issueTemplates: Array<{
  offset: number;
  num: number;
  title: string;
  projectId: string;
  assigneeId: string;
  priority: CalendarIssue["priority"];
  done?: boolean;
}> = [
  { offset: -10, num: 45, title: "迁移帮助中心搜索索引", projectId: "p_7", assigneeId: "m_5", priority: "low", done: true },
  { offset: -6, num: 87, title: "发布设计令牌包 1.0", projectId: "p_3", assigneeId: "m_3", priority: "medium", done: true },
  { offset: -4, num: 12, title: "梳理按席位计费规则", projectId: "p_6", assigneeId: "m_8", priority: "low" },
  { offset: -3, num: 118, title: "评审模板选择器状态", projectId: "p_1", assigneeId: "m_3", priority: "high" },
  { offset: -1, num: 61, title: "个人访问令牌作用域", projectId: "p_5", assigneeId: "m_6", priority: "high" },
  { offset: 0, num: 211, title: "Android 14 附件预览崩溃", projectId: "p_2", assigneeId: "m_7", priority: "urgent" },
  { offset: 1, num: 201, title: "弱网下离线队列重试", projectId: "p_2", assigneeId: "m_6", priority: "high" },
  { offset: 1, num: 94, title: "审查输入框焦点态", projectId: "p_3", assigneeId: "m_11", priority: "medium" },
  { offset: 2, num: 127, title: "为空白工作区准备示例项目", projectId: "p_1", assigneeId: "m_1", priority: "medium" },
  { offset: 2, num: 36, title: "发布页主视觉定稿", projectId: "p_4", assigneeId: "m_9", priority: "high" },
  { offset: 3, num: 130, title: "与管理层评审入职漏斗", projectId: "p_1", assigneeId: "m_1", priority: "medium" },
  { offset: 4, num: 131, title: "模板选择器：网格与预览态", projectId: "p_1", assigneeId: "m_4", priority: "low" },
  { offset: 5, num: 132, title: "第三轮可用性测试", projectId: "p_1", assigneeId: "m_5", priority: "medium" },
  { offset: 6, num: 204, title: "小屏看板拖拽", projectId: "p_2", assigneeId: "m_7", priority: "medium" },
  { offset: 6, num: 40, title: "五场发布的更新日志", projectId: "p_4", assigneeId: "m_10", priority: "low" },
  { offset: 6, num: 63, title: "按令牌限流", projectId: "p_5", assigneeId: "m_6", priority: "high" },
  { offset: 7, num: 91, title: "文档站：组件演练场", projectId: "p_3", assigneeId: "m_3", priority: "medium" },
  { offset: 8, num: 3, title: "容量报告指标口径", projectId: "p_8", assigneeId: "m_11", priority: "medium" },
];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateKeyWithOffset(offset: number) {
  const now = new Date();
  return toDateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  );
}

function buildCalendarData() {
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
  return { meetings, issues: [...issues, ...createdIssues] };
}

function buildSummary() {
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

function apiError(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  return NextResponse.json({ code, message, fields }, { status });
}

function isAuthed(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE)?.value === SESSION_VALUE;
}

function validationFields(issues: { path: PropertyKey[]; message: string }[]) {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

async function readJson(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const route = path.join("/");

  if (route === "auth/me") {
    if (!isAuthed(request)) {
      return apiError(401, "UNAUTHORIZED", "未登录");
    }
    const { password: _password, ...me } = DEMO_ACCOUNT;
    return NextResponse.json(me);
  }

  if (!isAuthed(request)) {
    return apiError(401, "UNAUTHORIZED", "未登录");
  }

  if (route === "dashboard/summary") {
    return NextResponse.json(buildSummary());
  }

  if (route === "tasks/mine") {
    return NextResponse.json({ items: tasks });
  }

  if (route === "members") {
    return NextResponse.json({ items: members });
  }

  if (route === "projects") {
    return NextResponse.json({ items: projects, total: projects.length });
  }

  if (route === "calendar") {
    return NextResponse.json(buildCalendarData());
  }

  if (route === "users") {
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number(request.nextUrl.searchParams.get("pageSize")) || 10)
    );
    const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
    const filtered = q
      ? users.filter(
          (user) =>
            user.name.toLowerCase().includes(q) ||
            user.email.toLowerCase().includes(q)
        )
      : users;
    const start = (page - 1) * pageSize;
    return NextResponse.json({
      items: filtered.slice(start, start + pageSize),
      page,
      pageSize,
      total: filtered.length,
    });
  }

  return apiError(404, "NOT_FOUND", "接口不存在");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const route = path.join("/");

  if (route === "auth/login") {
    const parsed = loginInputSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "提交的内容有误",
        validationFields(parsed.error.issues)
      );
    }
    if (
      parsed.data.email !== DEMO_ACCOUNT.email ||
      parsed.data.password !== DEMO_ACCOUNT.password
    ) {
      return apiError(401, "INVALID_CREDENTIALS", "邮箱或密码错误");
    }
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set({
      name: SESSION_COOKIE,
      value: SESSION_VALUE,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  if (route === "auth/logout") {
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set({
      name: SESSION_COOKIE,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  }

  if (!isAuthed(request)) {
    return apiError(401, "UNAUTHORIZED", "未登录");
  }

  if (route === "projects") {
    const parsed = projectInputSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "提交的内容有误",
        validationFields(parsed.error.issues)
      );
    }
    const code = parsed.data.code.toUpperCase();
    if (projects.some((project) => project.code === code)) {
      return apiError(400, "VALIDATION_ERROR", "提交的内容有误", {
        code: "项目代号已被使用",
      });
    }
    const id = `p_${nextProjectId++}`;
    const tones: Project["tone"][] = ["lavender", "sky", "peach", "mint", "rose"];
    const project: Project = {
      id,
      code,
      slug: `${code.toLowerCase()}-${id}`,
      name: parsed.data.name,
      description: parsed.data.description,
      leadId: parsed.data.leadId,
      progress: 0,
      health: "on_track",
      priority: parsed.data.priority,
      status: "planned",
      targetDate: parsed.data.targetDate,
      issuesDone: 0,
      issuesTotal: 0,
      tone: tones[(nextProjectId - 2) % tones.length],
    };
    projects.unshift(project);
    return NextResponse.json(project, { status: 201 });
  }

  if (route === "issues") {
    const parsed = issueInputSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "提交的内容有误",
        validationFields(parsed.error.issues)
      );
    }
    const project = projects.find((item) => item.id === parsed.data.projectId);
    if (!project) {
      return apiError(400, "VALIDATION_ERROR", "提交的内容有误", {
        projectId: "项目不存在",
      });
    }
    const issue: CalendarIssue = {
      id: `ci_new_${nextIssueNumber}`,
      code: `${project.code}-${String(nextIssueNumber++).padStart(3, "0")}`,
      title: parsed.data.title,
      dueDate: parsed.data.dueDate,
      projectId: project.id,
      projectCode: project.code,
      projectName: project.name,
      projectSlug: project.slug,
      tone: project.tone,
      priority: parsed.data.priority,
      done: false,
      assigneeId: parsed.data.assigneeId,
    };
    createdIssues.push(issue);
    project.issuesTotal += 1;
    return NextResponse.json(issue, { status: 201 });
  }

  if (route === "users") {
    const parsed = userInputSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "提交的内容有误",
        validationFields(parsed.error.issues)
      );
    }
    const email = parsed.data.email.toLowerCase();
    if (users.some((user) => user.email.toLowerCase() === email)) {
      return apiError(400, "VALIDATION_ERROR", "提交的内容有误", {
        email: "邮箱已被使用",
      });
    }
    const user: UserRecord = {
      id: `u_${nextUserId++}`,
      name: parsed.data.name,
      email: parsed.data.email,
      createdAt: new Date().toISOString(),
    };
    users.unshift(user);
    return NextResponse.json(user, { status: 201 });
  }

  return apiError(404, "NOT_FOUND", "接口不存在");
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;

  if (!isAuthed(request)) {
    return apiError(401, "UNAUTHORIZED", "未登录");
  }

  if (path[0] !== "users" || !path[1]) {
    return apiError(404, "NOT_FOUND", "接口不存在");
  }

  const user = users.find((item) => item.id === path[1]);
  if (!user) {
    return apiError(404, "NOT_FOUND", "用户不存在");
  }

  const parsed = userInputSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "提交的内容有误",
      validationFields(parsed.error.issues)
    );
  }

  const email = parsed.data.email.toLowerCase();
  if (
    users.some(
      (item) => item.id !== user.id && item.email.toLowerCase() === email
    )
  ) {
    return apiError(400, "VALIDATION_ERROR", "提交的内容有误", {
      email: "邮箱已被使用",
    });
  }

  user.name = parsed.data.name;
  user.email = parsed.data.email;
  return NextResponse.json(user);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;

  if (!isAuthed(request)) {
    return apiError(401, "UNAUTHORIZED", "未登录");
  }

  if (path[0] !== "projects" || !path[1]) {
    return apiError(404, "NOT_FOUND", "接口不存在");
  }

  const project = projects.find((item) => item.id === path[1]);
  if (!project) {
    return apiError(404, "NOT_FOUND", "项目不存在");
  }

  const body = await readJson(request);
  const parsed = projectStatusSchema.safeParse(
    body && typeof body === "object" && "status" in body
      ? (body as { status: unknown }).status
      : undefined
  );
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "提交的内容有误", {
      status: "请选择有效的项目状态",
    });
  }

  project.status = parsed.data;
  if (parsed.data === "completed") {
    project.progress = 100;
    project.issuesDone = project.issuesTotal;
  }
  return NextResponse.json(project);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;

  if (!isAuthed(request)) {
    return apiError(401, "UNAUTHORIZED", "未登录");
  }

  if (path[0] !== "users" || !path[1]) {
    return apiError(404, "NOT_FOUND", "接口不存在");
  }

  const index = users.findIndex((item) => item.id === path[1]);
  if (index === -1) {
    return apiError(404, "NOT_FOUND", "用户不存在");
  }

  users.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
