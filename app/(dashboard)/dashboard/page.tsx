"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  Bell,
  Car,
  Clock,
  Gauge,
} from "lucide-react";
import {
  ApproachDistributionBarChart,
  WaitingTimeTrendChart,
} from "@/components/charts/traffic-charts";
import { Junction3DCanvas } from "@/components/three/junction-3d-canvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { formatPhaseLabel, formatRelativeTime } from "@/lib/utils";
import { alertService } from "@/services/alert-service";
import { analyticsService } from "@/services/analytics-service";
import { trafficService } from "@/services/traffic-service";

export default function DashboardOverviewPage() {
  const { user } = useAuth();

  const overviewQuery = useQuery({
    queryKey: ["traffic-overview"],
    queryFn: () => trafficService.getOverview(),
    refetchInterval: 10_000,
  });

  const analyticsQuery = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: () => analyticsService.getAnalytics("24h", "All"),
  });

  const alertsQuery = useQuery({
    queryKey: ["alerts-recent"],
    queryFn: () => alertService.list(),
  });

  const activityQuery = useQuery({
    queryKey: ["activity-recent"],
    queryFn: () => trafficService.getActivity("all"),
  });

  const overview = overviewQuery.data?.data;
  const source = overviewQuery.data?.source ?? "demo";
  const primary = overview?.primary_junction;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
            Welcome back, {user?.full_name || "Operator"}
          </h1>
          <p className="mt-1 text-sm text-[#686B7D]">
            JunctionIQ Operational Control Center — {overview?.system_status || "Loading system status..."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/live-monitoring">
            <Button variant="secondary" size="sm">
              Open Live Monitoring
            </Button>
          </Link>
          <Link href="/signal-control">
            <Button variant="primary" size="sm">
              Signal Control
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <DemoNoticeBanner
        source={source}
        controllerConnected={overview?.controller_connected ?? false}
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => <Skeleton key={idx} className="h-32 w-full" />)
        ) : (
          <>
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Total Vehicles Detected (Demo)</CardDescription>
                  <Car className="h-4 w-4 text-[#719DD6]" />
                </div>
                <CardTitle className="text-3xl font-extrabold tabular-nums">
                  {overview?.kpis.total_vehicles_detected ?? 0}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[#686B7D]">Across 3 configured demonstration junctions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Current Traffic Density</CardDescription>
                  <Gauge className="h-4 w-4 text-[#719DD6]" />
                </div>
                <CardTitle className="text-3xl font-extrabold">
                  {overview?.kpis.current_traffic_density ?? "Moderate"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[#686B7D]">Primary demo intersection occupancy</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Average Waiting Time (Demo)</CardDescription>
                  <Clock className="h-4 w-4 text-[#D99A42]" />
                </div>
                <CardTitle className="text-3xl font-extrabold tabular-nums">
                  {overview?.kpis.avg_waiting_time_sec ?? 0}s
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[#686B7D]">Mean simulated approach delay per vehicle</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Active Alerts</CardDescription>
                  <Bell className="h-4 w-4 text-[#D85C65]" />
                </div>
                <CardTitle className="text-3xl font-extrabold tabular-nums">
                  {overview?.kpis.active_alerts ?? 0}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Link href="/alerts" className="text-xs font-semibold text-[#719DD6] hover:underline">
                  Review alert queue →
                </Link>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Main 4-Way Junction Overview + Approach Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Junction3DCanvas
            activePhase={primary?.active_phase || "NS_THROUGH"}
            approaches={primary?.approaches}
            heightClass="h-[340px]"
            caption={primary?.name || "Demo Junction 01"}
            autoCycleSignals={false}
          />
        </div>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Approach-Wise Status</CardTitle>
                <CardDescription>
                  North, South, East, and West metrics for {primary?.name || "Demo Junction 01"}
                </CardDescription>
              </div>
              <Badge variant="blue">{formatPhaseLabel(primary?.active_phase || "NS_THROUGH")}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {(primary?.approaches || []).map((app) => (
              <div
                key={app.direction}
                className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#25283A]">{app.direction} Approach</span>
                  <Badge
                    variant={
                      app.signal_color === "green"
                        ? "success"
                        : app.signal_color === "amber"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {app.signal_color.toUpperCase()}
                  </Badge>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-[#686B7D]">Vehicles</p>
                    <p className="font-bold tabular-nums text-[#25283A]">{app.vehicle_count}</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Queue</p>
                    <p className="font-bold tabular-nums text-[#25283A]">{app.queue_length_m} m</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Density</p>
                    <p className="font-bold tabular-nums text-[#25283A]">{app.density_pct}%</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Avg Wait</p>
                    <p className="font-bold tabular-nums text-[#25283A]">{app.avg_wait_sec}s</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Traffic Distribution by Approach</CardTitle>
            <CardDescription>Observed vehicle volume and density percentage (Demo profile)</CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsQuery.data?.data.by_approach ? (
              <ApproachDistributionBarChart data={analyticsQuery.data.data.by_approach} />
            ) : (
              <Skeleton className="h-64 w-full" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waiting-Time &amp; Queue Trend</CardTitle>
            <CardDescription>Simulated 24-hour average delay and queue buildup</CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsQuery.data?.data.trends ? (
              <WaitingTimeTrendChart data={analyticsQuery.data.data.trends} />
            ) : (
              <Skeleton className="h-64 w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Phase Timeline, Recent Alerts, Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Signal Phase Timeline</CardTitle>
            <CardDescription>Recent simulated phase transitions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(overview?.phase_timeline || []).map((entry, idx) => (
              <div
                key={`${entry.time}-${idx}`}
                className="flex items-center justify-between rounded-xl border border-[#DADBE8] bg-[#F4F4FA]/60 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#25283A]">{formatPhaseLabel(entry.phase)}</p>
                  <p className="text-[#686B7D]">{entry.mode}</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-bold text-[#25283A]">{entry.duration_sec}s</p>
                  <p className="text-[#9294A5]">{entry.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Alerts</CardTitle>
              <Link href="/alerts" className="text-xs font-semibold text-[#719DD6] hover:underline">
                View all
              </Link>
            </div>
            <CardDescription>Latest prototype events requiring review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(alertsQuery.data?.data || []).slice(0, 4).map((alert) => (
              <div key={alert.id} className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={alert.severity === "warning" ? "warning" : "info"}>
                    {alert.severity}
                  </Badge>
                  <span className="text-[#9294A5]">{formatRelativeTime(alert.created_at)}</span>
                </div>
                <p className="mt-1.5 font-bold text-[#25283A]">{alert.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[#686B7D]">{alert.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Link href="/activity" className="text-xs font-semibold text-[#719DD6] hover:underline">
                Full log
              </Link>
            </div>
            <CardDescription>Operator actions and engine events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(activityQuery.data?.data || []).slice(0, 4).map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 rounded-xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-3 text-xs">
                <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#719DD6]" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#25283A]">{item.action}</p>
                  <p className="mt-0.5 truncate text-[#686B7D]">{item.actor} • {formatRelativeTime(item.created_at)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
