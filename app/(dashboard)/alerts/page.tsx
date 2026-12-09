"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCircle2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime } from "@/lib/utils";
import { alertService } from "@/services/alert-service";
import type { AlertItem } from "@/types";

export default function AlertsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [localOverrides, setLocalOverrides] = useState<Record<string, string>>({});
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);

  const alertsQuery = useQuery({
    queryKey: ["alerts", severity, category, statusFilter],
    queryFn: () => alertService.list({ severity, category, status: statusFilter }),
  });

  const alerts = useMemo(() => {
    const base = (alertsQuery.data?.data ?? []).map((item) => ({
      ...item,
      status: localOverrides[item.id] || item.status,
    }));
    return base.filter(
      (a) =>
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.description.toLowerCase().includes(search.toLowerCase()) ||
        a.junction_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [alertsQuery.data, localOverrides, search]);

  const handleAcknowledge = async (alert: AlertItem) => {
    await alertService.acknowledge(alert.id);
    setLocalOverrides((prev) => ({ ...prev, [alert.id]: "acknowledged" }));
    queryClient.invalidateQueries({ queryKey: ["alerts"] });
    pushToast({ variant: "info", title: "Alert acknowledged", description: alert.title });
  };

  const handleResolve = async (alert: AlertItem) => {
    await alertService.resolve(alert.id);
    setLocalOverrides((prev) => ({ ...prev, [alert.id]: "resolved" }));
    queryClient.invalidateQueries({ queryKey: ["alerts"] });
    pushToast({ variant: "success", title: "Alert resolved", description: alert.title });
    setSelectedAlert(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
          Alerts &amp; Safety Events
        </h1>
        <p className="mt-1 text-sm text-[#686B7D]">
          Review stop-line violations, pedestrian demand triggers, queue buildup, connection health, and manual emergency logs.
        </p>
      </div>

      <DemoNoticeBanner
        source={alertsQuery.data?.source ?? "demo"}
        label="Honest Alert Feed: Only seeded demonstration scenarios and actual connection states are shown—no fabricated critical emergencies."
      />

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9294A5]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alerts..."
            aria-label="Search alerts"
            className="h-11 w-full rounded-xl border border-[#DADBE8] bg-[#F4F4FA] pr-3 pl-10 text-sm text-[#25283A]"
          />
        </div>

        <select
          aria-label="Filter by severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
        >
          <option value="all">All Severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="danger">Critical</option>
        </select>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
        >
          <option value="all">All Categories</option>
          <option value="stop_line_violation">Stop-line violation</option>
          <option value="pedestrian_crossing">Pedestrian crossing</option>
          <option value="high_congestion">High congestion</option>
          <option value="unusual_queue">Unusual queue buildup</option>
          <option value="system_connection_failure">System connection</option>
          <option value="manual_emergency_priority">Manual emergency priority</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {alertsQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => <Skeleton key={idx} className="h-24 w-full" />)
        ) : alerts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-[#686B7D]">
              <Bell className="mx-auto mb-2 h-6 w-6 text-[#9294A5]" />
              No alerts match the selected filters.
            </CardContent>
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id} className="p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        alert.severity === "danger"
                          ? "danger"
                          : alert.severity === "warning"
                            ? "warning"
                            : "info"
                      }
                    >
                      {alert.severity}
                    </Badge>
                    <Badge variant="neutral">{alert.category.replaceAll("_", " ")}</Badge>
                    <Badge variant={alert.status === "resolved" ? "success" : "peach"}>
                      {alert.status}
                    </Badge>
                    <span className="text-xs text-[#9294A5]">{formatDateTime(alert.created_at)}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#25283A]">{alert.title}</h2>
                  <p className="text-sm text-[#686B7D]">{alert.description}</p>
                  <p className="text-xs font-medium text-[#9294A5]">{alert.junction_name}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedAlert(alert)}>
                    Details
                  </Button>
                  {alert.status === "open" && (
                    <Button variant="primary" size="sm" onClick={() => handleAcknowledge(alert)}>
                      Acknowledge
                    </Button>
                  )}
                  {alert.status !== "resolved" && (
                    <Button variant="dark" size="sm" onClick={() => handleResolve(alert)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal
        open={Boolean(selectedAlert)}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.title || "Alert Details"}
        description={selectedAlert?.junction_name}
      >
        {selectedAlert && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant={selectedAlert.severity === "warning" ? "warning" : "info"}>
                {selectedAlert.severity}
              </Badge>
              <Badge variant="neutral">{selectedAlert.category.replaceAll("_", " ")}</Badge>
              <Badge variant="peach">{selectedAlert.status}</Badge>
            </div>
            <p className="leading-relaxed text-[#686B7D]">{selectedAlert.description}</p>
            <p className="text-xs text-[#9294A5]">Logged: {formatDateTime(selectedAlert.created_at)}</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedAlert(null)}>
                Close
              </Button>
              {selectedAlert.status !== "resolved" && (
                <Button variant="primary" size="sm" onClick={() => handleResolve(selectedAlert)}>
                  Mark Resolved
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
