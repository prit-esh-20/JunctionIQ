"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ApproachDistributionBarChart,
  PhaseDistributionChart,
  VehicleAndPedestrianTrendChart,
  WaitingTimeTrendChart,
} from "@/components/charts/traffic-charts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsService } from "@/services/analytics-service";

export default function AnalyticsPage() {
  const [range, setRange] = useState("24h");
  const [approach, setApproach] = useState("All");

  const analyticsQuery = useQuery({
    queryKey: ["analytics", range, approach],
    queryFn: () => analyticsService.getAnalytics(range, approach),
  });

  const data = analyticsQuery.data?.data;
  const totalVehicles = (data?.trends || []).reduce((acc, row) => acc + row.vehicles, 0);
  const totalPedestrians = (data?.trends || []).reduce((acc, row) => acc + row.pedestrians, 0);
  const peakSlot = (data?.trends || []).reduce(
    (best, row) => (row.vehicles > best.vehicles ? row : best),
    { slot: "18:00", vehicles: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
            Traffic Analytics
          </h1>
          <p className="mt-1 text-sm text-[#686B7D]">
            Evaluate approach density, queue-length patterns, waiting-time trends, and signal phase utilization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DADBE8] bg-white p-2.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="range-select" className="text-xs font-semibold text-[#686B7D]">
              Window:
            </label>
            <select
              id="range-select"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="h-9 rounded-lg border border-[#DADBE8] bg-[#F4F4FA] px-2.5 text-xs font-semibold text-[#25283A]"
            >
              <option value="1h">Last 1 Hour</option>
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="approach-select" className="text-xs font-semibold text-[#686B7D]">
              Approach:
            </label>
            <select
              id="approach-select"
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
              className="h-9 rounded-lg border border-[#DADBE8] bg-[#F4F4FA] px-2.5 text-xs font-semibold text-[#25283A]"
            >
              <option value="All">All Approaches</option>
              <option value="North">North</option>
              <option value="South">South</option>
              <option value="East">East</option>
              <option value="West">West</option>
            </select>
          </div>
        </div>
      </div>

      <DemoNoticeBanner source={analyticsQuery.data?.source ?? "demo"} />

      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Observed Vehicles (Demo Window)</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums">{totalVehicles}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pedestrian Activity (Demo Window)</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums">{totalPedestrians}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Peak Traffic Period</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums">{peakSlot.slot}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {analyticsQuery.isLoading || !data ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Vehicle &amp; Pedestrian Count Trends</CardTitle>
              <CardDescription>Filter: {range} • {approach}</CardDescription>
            </CardHeader>
            <CardContent>
              <VehicleAndPedestrianTrendChart data={data.trends} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Waiting Time &amp; Queue-Length Trends</CardTitle>
              <CardDescription>Average delay (s) and queue extent (m)</CardDescription>
            </CardHeader>
            <CardContent>
              <WaitingTimeTrendChart data={data.trends} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Traffic Density by Approach</CardTitle>
              <CardDescription>Directional comparison across intersection legs</CardDescription>
            </CardHeader>
            <CardContent>
              <ApproachDistributionBarChart data={data.by_approach} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Signal Phase Distribution</CardTitle>
              <CardDescription>Share of cycle time allocated per signal phase</CardDescription>
            </CardHeader>
            <CardContent>
              <PhaseDistributionChart data={data.phase_distribution} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
