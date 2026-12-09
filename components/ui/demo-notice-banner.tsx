import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DemoNoticeBannerProps {
  source?: "api" | "demo";
  controllerConnected?: boolean;
  label?: string;
}

export function DemoNoticeBanner({
  source = "demo",
  controllerConnected = false,
  label,
}: DemoNoticeBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] px-4 py-3 text-xs sm:text-sm">
      <div className="flex items-center gap-2.5 text-[#25283A]">
        <Info className="h-4 w-4 shrink-0 text-[#719DD6]" aria-hidden="true" />
        <span>
          {label ||
            "Demonstration Prototype: Showing simulated junction telemetry and illustrative traffic metrics (not live city deployment data)."}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={source === "api" ? "info" : "peach"}>
          {source === "api" ? "FastAPI Connected (Demo Data)" : "Offline Demo Fallback"}
        </Badge>
        <Badge variant={controllerConnected ? "success" : "neutral"}>
          {controllerConnected ? "Controller Online" : "Hardware Disconnected"}
        </Badge>
      </div>
    </div>
  );
}
