"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { reportService } from "@/services/report-service";

export default function ReportsPage() {
  const { pushToast } = useToast();
  const [dateFrom, setDateFrom] = useState("2026-12-02");
  const [dateTo, setDateTo] = useState("2026-12-09");

  const reportQuery = useQuery({
    queryKey: ["report-summary", dateFrom, dateTo],
    queryFn: () => reportService.getSummary(dateFrom, dateTo),
  });

  const report = reportQuery.data?.data;

  const handleExportCsv = async () => {
    if (!report) return;
    await reportService.downloadCsv(report);
    pushToast({
      variant: "success",
      title: "CSV Report Exported",
      description: `Downloaded demonstration summary for ${dateFrom} to ${dateTo}.`,
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
            Traffic Reports &amp; Exports
          </h1>
          <p className="mt-1 text-sm text-[#686B7D]">
            Approach-wise traffic summaries, congestion profiles, waiting-time analysis, and alert breakdowns.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            aria-label="Report start date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 rounded-xl border border-[#DADBE8] bg-white px-3 text-xs font-semibold text-[#25283A]"
          />
          <input
            type="date"
            aria-label="Report end date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 rounded-xl border border-[#DADBE8] bg-white px-3 text-xs font-semibold text-[#25283A]"
          />
          <Button variant="secondary" size="sm" onClick={handlePrintPdf}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
          <Button variant="primary" size="sm" onClick={handleExportCsv} disabled={!report}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <DemoNoticeBanner source={reportQuery.data?.source ?? "demo"} />

      {reportQuery.isLoading || !report ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Observed Vehicles (Demo)</CardDescription>
                <CardTitle className="text-2xl font-extrabold tabular-nums">
                  {report.summary.total_observed_vehicles}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Mean Wait Time</CardDescription>
                <CardTitle className="text-2xl font-extrabold tabular-nums">
                  {report.summary.mean_wait_time_sec}s
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Peak Congestion Window</CardDescription>
                <CardTitle className="text-lg font-extrabold">{report.summary.peak_period}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Logged Alerts</CardDescription>
                <CardTitle className="text-2xl font-extrabold tabular-nums">
                  {report.summary.total_alerts_logged}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Approach-Wise Analysis ({report.date_from} to {report.date_to})</CardTitle>
              <CardDescription>Demonstration figures per intersection leg</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#DADBE8] text-xs font-bold text-[#686B7D] uppercase">
                    <th className="py-3 pr-4">Approach</th>
                    <th className="py-3 pr-4">Vehicles (Demo)</th>
                    <th className="py-3 pr-4">Avg Queue (m)</th>
                    <th className="py-3 pr-4">Avg Wait (s)</th>
                    <th className="py-3">Congestion Index</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DADBE8]/70">
                  {report.approaches.map((row) => (
                    <tr key={row.approach}>
                      <td className="py-3 pr-4 font-bold text-[#25283A]">{row.approach}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.vehicles}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.avg_queue_m} m</td>
                      <td className="py-3 pr-4 tabular-nums">{row.avg_wait_sec} s</td>
                      <td className="py-3">
                        <Badge
                          variant={
                            row.congestion_index === "Elevated"
                              ? "warning"
                              : row.congestion_index === "Low"
                                ? "success"
                                : "blue"
                          }
                        >
                          {row.congestion_index}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alert Summary Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {report.alerts_breakdown.map((item) => (
                <div key={item.category} className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                  <p className="text-xs font-semibold text-[#686B7D] capitalize">
                    {item.category.replaceAll("_", " ")}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#25283A]">{item.count}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
