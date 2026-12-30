// 演示用 mock 后端；配置 BACKEND_URL 后 /api/backend 会被 next.config 的 rewrite 转发到真实后端
import { NextResponse, type NextRequest } from "next/server";
import { loginInputSchema } from "@/features/auth/schema";
import { issueInputSchema, type CalendarIssue } from "@/features/calendar/schema";
import {
  projectInputSchema,
  projectStatusSchema,
  type Project,
} from "@/features/projects/schema";
import { userInputSchema } from "@/features/users/schema";
import {
  DEMO_ACCOUNT,
  SESSION_COOKIE,
  SESSION_VALUE,
  members,
  projects,
  state,
  tasks,
  users,
} from "./data";
import { buildCalendarData, buildSummary } from "./responses";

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
    const id = `p_${state.nextProjectId++}`;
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
      tone: tones[(state.nextProjectId - 2) % tones.length],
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
      id: `ci_new_${state.nextIssueNumber}`,
      code: `${project.code}-${String(state.nextIssueNumber++).padStart(3, "0")}`,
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
    state.createdIssues.push(issue);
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
      id: `u_${state.nextUserId++}`,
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
