import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About JunctionIQ",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="blue">About the Project</Badge>
        <h1 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
          Rethinking Urban Signal Timing with Honest, Safety-First AI.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#686B7D]">
          JunctionIQ is an adaptive traffic management and road safety prototype built to explore how computer vision and deterministic signal safety rules can work together at four-way intersections.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#DADBE8] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#25283A]">Why JunctionIQ Exists</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#686B7D]">
            Fixed-time traffic controllers repeat the same green and red durations regardless of queue length or pedestrian arrival. JunctionIQ replaces blind timers with vision-derived traffic metrics—vehicle counts, queue estimates, and waiting-time pressure—before applying bounded phase adjustments.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-[#25283A]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" />
              <span>Focused on single-junction clarity, modularity, and auditability.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" />
              <span>Every adaptive change goes through conflict and clearance validation.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" />
              <span>Designed for both SUMO / video testbeds and ESP32 MQTT prototypes.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-[#F5B69E] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-bold text-[#25283A]">
            <Info className="h-4 w-4 text-[#D99A42]" />
            <span>Prototype Scope &amp; Limitations</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#686B7D]">
            We represent the current prototype transparently:
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-[#686B7D]">
            <li>• Automatic ambulance/emergency detection is future scope; emergency priority is currently operator-triggered manually.</li>
            <li>• No real-world municipal intersection deployments are claimed.</li>
            <li>• When live camera streams or ESP32 hardware are disconnected, the platform displays clearly labelled demonstration data.</li>
            <li>• No fabricated reduction percentages or synthetic benchmark claims are presented.</li>
          </ul>
          <div className="mt-6">
            <Link href="/dashboard">
              <Button variant="primary" size="md">
                Open Control Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
