import { DEMO_REPORT_SUMMARY } from "@/lib/demo-data";
import { apiRequest, getApiBaseUrl } from "@/services/api-client";
import type { ReportSummaryResponse } from "@/types";

export const reportService = {
  async getSummary(dateFrom: string, dateTo: string): Promise<{ data: ReportSummaryResponse; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<ReportSummaryResponse>(
        `/api/reports/summary?date_from=${encodeURIComponent(dateFrom)}&date_to=${encodeURIComponent(dateTo)}`
      );
      return { data, source: "api" };
    } catch {
      return {
        data: {
          ...DEMO_REPORT_SUMMARY,
          date_from: dateFrom,
          date_to: dateTo,
        },
        source: "demo",
      };
    }
  },

  async downloadCsv(summary: ReportSummaryResponse): Promise<void> {
    try {
      const response = await fetch(
        `${getApiBaseUrl()}/api/reports/export?date_from=${encodeURIComponent(summary.date_from)}&date_to=${encodeURIComponent(summary.date_to)}`
      );
      if (response.ok) {
        const blob = await response.blob();
        triggerBlobDownload(blob, `junctioniq-demo-report-${summary.date_from}-to-${summary.date_to}.csv`);
        return;
      }
    } catch {
      // Fallback to client-side CSV generation using current report data
    }

    const lines = [
      ["Dataset Notice", "JunctionIQ Demonstration Report (Not Real-World Deployment Data)"],
      ["Date Range", `${summary.date_from} to ${summary.date_to}`],
      [],
      ["Approach", "Observed Vehicles (Demo)", "Avg Queue Length (m)", "Avg Wait Time (s)", "Congestion Level"],
      ...summary.approaches.map((a) => [
        a.approach,
        String(a.vehicles),
        String(a.avg_queue_m),
        String(a.avg_wait_sec),
        a.congestion_index,
      ]),
    ];
    const csvContent = lines.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    triggerBlobDownload(blob, `junctioniq-demo-report-${summary.date_from}-to-${summary.date_to}.csv`);
  },
};

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
