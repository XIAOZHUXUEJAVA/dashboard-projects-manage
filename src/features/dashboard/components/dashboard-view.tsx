"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import { useSummaryQuery } from "../queries";
import { DashboardGreeting } from "./greeting";
import { QuickActions } from "./quick-actions";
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
    <div className="mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 rounded-2xl md:h-16" />
        ))}
      </div>
      <Skeleton className="h-24 rounded-2xl" />
      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <Skeleton className="h-72 rounded-2xl xl:col-span-8" />
        <Skeleton className="h-72 rounded-2xl xl:col-span-4" />
      </div>
      <div className="grid gap-[var(--gap)] lg:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl lg:col-span-7 xl:col-span-8" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-5 xl:col-span-4" />
      </div>
      <div className="grid gap-[var(--gap)] md:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl xl:col-span-8" />
        <Skeleton className="h-80 rounded-2xl xl:col-span-4" />
      </div>
    </div>
  );
}

export function DashboardView() {
  const { data, isPending, isError, refetch } = useSummaryQuery();
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  if (isPending) {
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
          <div className="mx-auto max-w-2xl rounded-2xl border bg-card">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </div>
      </LoadingSwap>
    );
  }

  return (
    <LoadingSwap loading={false} skeleton={<DashboardSkeleton />}>
      <>
        <div className="page-blocks mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
        <DashboardGreeting
          stats={data.greetingStats}
          onNewProject={() => setNewProjectOpen(true)}
        />
        <QuickActions onNewProject={() => setNewProjectOpen(true)} />
        <MetricTray metrics={data.metrics} />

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
          <MyDay tasks={data.myDay} />
          <UpcomingMeetings meetings={data.meetings} />
        </div>

        <div className="grid gap-[var(--gap)] xl:grid-cols-12">
          <ProjectsTray projects={data.projects} />
          <TimeZones
            timezones={data.timezones}
            memberCount={12}
            onlineCount={data.team.onlineCount}
          />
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
