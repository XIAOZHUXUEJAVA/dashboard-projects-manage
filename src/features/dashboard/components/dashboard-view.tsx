"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import { PAGE_SHELL, SKELETON_SHELL } from "@/lib/styles";
import { useMounted } from "@/lib/use-mounted";
import { useSummaryQuery } from "../queries";
import { DashboardGreeting } from "./greeting";
import { MetricTray } from "./metric-tray";
import { TeamTimeline } from "./team-timeline";
import { SprintGauge } from "./sprint-gauge";
import { HoursChart } from "./hours-chart";
import { TeamPanel } from "./team-panel";
import { FocusBlocks } from "./focus-blocks";
import { MyDay } from "./my-day";
import { UpcomingMeetings } from "./upcoming-meetings";
import { ProjectsTray } from "./projects-tray";
import { TimeZones } from "./time-zones";

function DashboardSkeleton() {
  return (
    <div className={SKELETON_SHELL}>
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <Skeleton className="h-24 rounded-lg" />
      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <Skeleton className="h-72 rounded-lg xl:col-span-8" />
        <Skeleton className="h-72 rounded-lg xl:col-span-4" />
      </div>
      <div className="grid gap-[var(--gap)] lg:grid-cols-12">
        <Skeleton className="h-80 rounded-lg lg:col-span-7 xl:col-span-8" />
        <Skeleton className="h-80 rounded-lg lg:col-span-5 xl:col-span-4" />
      </div>
      <div className="grid gap-[var(--gap)] md:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <Skeleton className="h-80 rounded-lg xl:col-span-8" />
        <Skeleton className="h-80 rounded-lg xl:col-span-4" />
      </div>
    </div>
  );
}

export function DashboardView() {
  const { data, isPending, isError, refetch } = useSummaryQuery();
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const mounted = useMounted();

  if (isPending || !mounted) {
    return (
      <LoadingSwap loading skeleton={<DashboardSkeleton />}>
        {null}
      </LoadingSwap>
    );
  }

  if (isError || !data) {
    return (
      <LoadingSwap loading={false} skeleton={<DashboardSkeleton />}>
        <div className="page-blocks px-gutter py-10">
          <div className="mx-auto max-w-2xl rounded-lg border bg-card">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </div>
      </LoadingSwap>
    );
  }

  return (
    <LoadingSwap loading={false} skeleton={<DashboardSkeleton />}>
      <>
        <div className={PAGE_SHELL}>
        <DashboardGreeting
          stats={data.greetingStats}
          onNewProject={() => setNewProjectOpen(true)}
        />
        <MetricTray metrics={data.metrics} />

        <div className="grid gap-[var(--gap)] xl:grid-cols-12">
          <ProjectsTray projects={data.projects} />
          <div className="flex min-w-0 flex-col xl:col-span-4 [&>*]:flex-1">
            <MyDay tasks={data.myDay} />
          </div>
        </div>

        <div className="grid gap-[var(--gap)] xl:grid-cols-12">
          <TeamTimeline timeline={data.timeline} />
          <SprintGauge sprint={data.sprint} />
        </div>

        <div className="grid gap-[var(--gap)] lg:grid-cols-12">
          <HoursChart hours={data.hours} />
          <TeamPanel team={data.team} />
        </div>

        <div className="grid gap-[var(--gap)] md:grid-cols-2 xl:grid-cols-3">
          <FocusBlocks focus={data.focus} />
          <TimeZones
            timezones={data.timezones}
            memberCount={12}
            onlineCount={data.team.onlineCount}
          />
          <UpcomingMeetings meetings={data.meetings} />
        </div>

      </div>

        <NewProjectDialog
          open={newProjectOpen}
          onOpenChange={setNewProjectOpen}
        />
      </>
    </LoadingSwap>
  );
}
