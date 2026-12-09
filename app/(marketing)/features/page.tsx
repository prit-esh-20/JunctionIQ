import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Camera,
  Footprints,
  Gauge,
  Layers,
  Radar,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Features",
};

const FEATURE_LIST = [
  {
    icon: Camera,
    title: "AI Vehicle Detection",
    detail: "Detects multi-class vehicles across North, South, East, and West approach ROIs using YOLO models.",
    scope: "Core Prototype",
  },
  {
    icon: Footprints,
    title: "Pedestrian Detection & Crossing",
    detail: "Monitors crosswalk staging zones so pedestrian phases are scheduled without neglecting waiting foot traffic.",
    scope: "Core Prototype",
  },
  {
    icon: Radar,
    title: "Multi-Object Tracking (ByteTrack)",
    detail: "Assigns consistent tracking IDs across video frames to compute dwell times and avoid duplicate counts.",
    scope: "Core Prototype",
  },
  {
    icon: Layers,
    title: "Queue-Length Estimation",
    detail: "Calculates stop-line queue extent per approach in meters to prioritize congested legs.",
    scope: "Core Prototype",
  },
  {
    icon: Timer,
    title: "Adaptive Green-Light Timing",
    detail: "Scales green durations dynamically within operator-configured minimum and maximum safety thresholds.",
    scope: "Core Prototype",
  },
  {
    icon: Gauge,
    title: "Traffic Density & Waiting Analysis",
    detail: "Computes occupancy percentage and average approach delay for real-time and historical evaluation.",
    scope: "Core Prototype",
  },
  {
    icon: ShieldCheck,
    title: "Stop-Line Violation Monitoring",
    detail: "Logs bounding boxes crossing stop-line polygons during red or clearance intervals for operator review.",
    scope: "Core Prototype",
  },
  {
    icon: AlertTriangle,
    title: "Manual Emergency Priority",
    detail: "Authorized operators can trigger a conflict-checked priority phase; automated siren/vision detection remains future scope.",
    scope: "Manual Operator Control",
  },
  {
    icon: BarChart3,
    title: "Analytics, Alerts & CSV Reports",
    detail: "Interactive Recharts dashboards, filterable alert triage, activity audit logs, and downloadable CSV summaries.",
    scope: "Operational Suite",
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-[#DADBE8] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <Badge variant="blue">Platform Capabilities</Badge>
          <h1 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
            Comprehensive Junction Intelligence &amp; Safety Tooling.
          </h1>
          <p className="mt-3 text-base text-[#686B7D]">
            Every feature in JunctionIQ connects perception outputs directly to bounded signal decisions and operator observability.
          </p>
        </div>
        <Link href="/#simulator">
          <Button variant="primary">
            Try Interactive Simulator
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_LIST.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex flex-col justify-between rounded-2xl border border-[#DADBE8] bg-white p-6">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8DB9F0]/22 text-[#25283A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant={item.scope === "Manual Operator Control" ? "peach" : "neutral"}>
                    {item.scope}
                  </Badge>
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#25283A]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#686B7D]">{item.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
