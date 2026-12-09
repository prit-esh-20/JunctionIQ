"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { WaitingTimeTrendChart } from "@/components/charts/traffic-charts";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPhaseLabel } from "@/lib/utils";
import { analyticsService } from "@/services/analytics-service";
import { junctionService } from "@/services/junction-service";

export default function JunctionDetailPage() {
  const params = useParams<{ id: string }>();
  const junctionId = params?.id || "demo-j1";

  const junctionQuery = useQuery({
    queryKey: ["junction-detail", junctionId],
    queryFn: () => junctionService.getById(junctionId),
  });

  const analyticsQuery = useQuery({
    queryKey: ["junction-history", junctionId],
    queryFn: () => analyticsService.getAnalytics("24h", "All"),
  });

  const junction = junctionQuery.data?.data;

  if (junctionQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!junction) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h1 className="text-xl font-bold text-[#25283A]">Junction Not Found</h1>
          <p className="mt-2 text-sm text-[#686B7D]">The requested junction ID does not exist.</p>
          <Link href="/junctions" className="mt-5 inline-block">
            <Button variant="primary">Back to Junctions</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/junctions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#686B7D] hover:text-[#25283A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Junction List
          </Link>
          <h1 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-bold tracking-tight text-[#25283A]">
            {junction.name}
          </h1>
          <p className="text-sm text-[#686B7D]">{junction.location}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="peach">Configured Demo Junction</Badge>
          <Badge variant="blue">{formatPhaseLabel(junction.active_phase)}</Badge>
        </div>
      </div>

      <DemoNoticeBanner source={junctionQuery.data?.source ?? "demo"} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Junction2DMap
            approaches={junction.approaches}
            activePhase={junction.active_phase}
            title="Approach Geometry & Signal State"
            subtitle={`Signal mode: ${junction.signal_state}`}
          />
        </div>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Approach-Wise Telemetry</CardTitle>
            <CardDescription>Vehicle counts, queue lengths, and wait times</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {junction.approaches.map((app) => (
              <div
                key={app.direction}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 p-4 text-xs sm:text-sm"
              >
                <div>
                  <p className="font-bold text-[#25283A]">{app.direction} Leg</p>
                  <p className="text-xs text-[#686B7D]">{app.pedestrian_count} pedestrians waiting</p>
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span><strong>{app.vehicle_count}</strong> veh</span>
                  <span><strong>{app.queue_length_m}</strong> m</span>
                  <span><strong>{app.avg_wait_sec}</strong> s</span>
                  <Badge variant={app.signal_color === "green" ? "success" : "danger"}>
                    {app.signal_color}
                  </Badge>
                </div>
              </div>
            ))}

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#686B7D]">Min Green</p>
                <p className="font-bold text-[#25283A]">{junction.min_green_sec}s</p>
              </div>
              <div>
                <p className="text-[#686B7D]">Max Green</p>
                <p className="font-bold text-[#25283A]">{junction.max_green_sec}s</p>
              </div>
              <div>
                <p className="text-[#686B7D]">Amber</p>
                <p className="font-bold text-[#25283A]">{junction.amber_sec}s</p>
              </div>
              <div>
                <p className="text-[#686B7D]">Clearance</p>
                <p className="font-bold text-[#25283A]">{junction.clearance_sec}s</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historical Traffic &amp; Delay Profile (Demo)</CardTitle>
          <CardDescription>Simulated 24-hour wait time and queue trend for this intersection profile</CardDescription>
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
  );
}
