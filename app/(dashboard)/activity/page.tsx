"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";
import { trafficService } from "@/services/traffic-service";

export default function ActivityPage() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const activityQuery = useQuery({
    queryKey: ["activity-log", category],
    queryFn: () => trafficService.getActivity(category),
  });

  const logs = useMemo(() => {
    return (activityQuery.data?.data ?? []).filter(
      (item) =>
        item.action.toLowerCase().includes(search.toLowerCase()) ||
        item.details.toLowerCase().includes(search.toLowerCase()) ||
        item.actor.toLowerCase().includes(search.toLowerCase())
    );
  }, [activityQuery.data, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
          Activity &amp; Audit Logs
        </h1>
        <p className="mt-1 text-sm text-[#686B7D]">
          Chronological trace of user sessions, signal phase updates, configuration edits, alert acknowledgements, and system events.
        </p>
      </div>

      <DemoNoticeBanner source={activityQuery.data?.source ?? "demo"} />

      <div className="flex flex-col gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9294A5]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by actor, action, or details..."
            aria-label="Filter activity logs"
            className="h-11 w-full rounded-xl border border-[#DADBE8] bg-[#F4F4FA] pr-3 pl-10 text-sm text-[#25283A]"
          />
        </div>
        <select
          aria-label="Filter by activity category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
        >
          <option value="all">All Categories</option>
          <option value="user">User Activity</option>
          <option value="signal">Signal Changes</option>
          <option value="config">Configuration</option>
          <option value="alert">Alert Actions</option>
          <option value="system">System Events</option>
        </select>
      </div>

      <div className="space-y-3">
        {activityQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => <Skeleton key={idx} className="h-20 w-full" />)
        ) : logs.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-[#686B7D]">
              No activity entries match your filters.
            </CardContent>
          </Card>
        ) : (
          logs.map((entry) => (
            <Card key={entry.id} className="p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8DB9F0]/22 text-[#25283A]">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="blue">{entry.category}</Badge>
                      <span className="text-xs font-semibold text-[#686B7D]">{entry.actor}</span>
                    </div>
                    <h2 className="mt-1 text-sm font-bold text-[#25283A]">{entry.action}</h2>
                    <p className="mt-0.5 text-xs text-[#686B7D]">{entry.details}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs tabular-nums text-[#9294A5]">
                  {formatDateTime(entry.created_at)}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
