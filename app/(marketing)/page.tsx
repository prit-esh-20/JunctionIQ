import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  Footprints,
  Gauge,
  Layers,
  Lock,
  Radio,
  Radar,
  ShieldCheck,
  Sparkles,
  Timer,
  TrafficCone,
} from "lucide-react";
import { InteractiveSimulator } from "@/components/landing/interactive-simulator";
import { MotionReveal } from "@/components/landing/motion-reveal";
import {
  HowItWorksPipeline,
  InteractiveArchitectureDiagram,
} from "@/components/landing/workflow-and-architecture";
import { Junction3DCanvas } from "@/components/three/junction-3d-canvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CAPABILITY_STRIP = [
  {
    icon: Eye,
    title: "AI Vehicle Detection",
    desc: "Detects multi-class vehicles across incoming lanes from intersection camera feeds.",
  },
  {
    icon: TrafficCone,
    title: "Adaptive Signal Control",
    desc: "Adjusts green durations dynamically within safety-bounded minimum and maximum limits.",
  },
  {
    icon: BarChart3,
    title: "Traffic Analytics",
    desc: "Captures approach density, queue length, and average waiting-time patterns.",
  },
  {
    icon: Footprints,
    title: "Pedestrian Safety",
    desc: "Monitors crosswalk waiting zones and protects pedestrian clearance intervals.",
  },
];

const CORE_FEATURES = [
  {
    icon: Camera,
    title: "AI Vehicle Detection",
    desc: "Identifies cars, two-wheelers, buses, and trucks per road approach using YOLO vision models.",
    accent: "blue",
  },
  {
    icon: Footprints,
    title: "Pedestrian Detection",
    desc: "Tracks waiting and crossing pedestrians near crosswalks so signal logic accounts for foot traffic.",
    accent: "peach",
  },
  {
    icon: Radar,
    title: "Multi-Object Tracking",
    desc: "ByteTrack maintains persistent vehicle IDs across frames to avoid duplicate counts and estimate dwell.",
    accent: "blue",
  },
  {
    icon: Layers,
    title: "Queue-Length Estimation",
    desc: "Measures spatial queue buildup behind stop lines to distinguish light flow from backed-up lanes.",
    accent: "blue",
  },
  {
    icon: Timer,
    title: "Adaptive Signal Timing",
    desc: "Allocates green duration proportionally to observed demand while honoring strict safety bounds.",
    accent: "peach",
  },
  {
    icon: Gauge,
    title: "Congestion Analysis",
    desc: "Classifies approach load into clear density levels to highlight bottlenecks as they emerge.",
    accent: "blue",
  },
  {
    icon: AlertTriangle,
    title: "Manual Emergency Priority",
    desc: "Allows authorized operators to trigger a safe, conflict-checked emergency corridor manually.",
    accent: "peach",
  },
  {
    icon: ShieldCheck,
    title: "Traffic Violation Monitoring",
    desc: "Flags stop-line crossing events during red or clearance phases for operator review.",
    accent: "blue",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Generates structured approach summaries, historical trend charts, and exportable CSV reports.",
    accent: "blue",
  },
];

const TECH_STACK = [
  { name: "Python", role: "Core Vision & Control Runtime", category: "Backend" },
  { name: "YOLO", role: "Real-Time Vehicle & Pedestrian Detection", category: "Computer Vision" },
  { name: "OpenCV", role: "Frame Ingestion & Approach ROI Processing", category: "Computer Vision" },
  { name: "ByteTrack", role: "Multi-Object Tracking & Trajectory IDs", category: "Tracking" },
  { name: "FastAPI", role: "REST APIs, Validation & WebSocket Telemetry", category: "Backend" },
  { name: "Next.js & React", role: "Operational Monitoring & Control Interface", category: "Frontend" },
  { name: "MQTT", role: "Lightweight Pub/Sub Signal Messaging", category: "IoT Protocol" },
  { name: "ESP32", role: "Edge Microcontroller Signal Interface", category: "Hardware Prototype" },
  { name: "SUMO", role: "Optional Microscopic Traffic Simulation Tool", category: "Simulation" },
];

const EVALUATION_METRICS = [
  { label: "Vehicle Count", unit: "vehicles / approach", desc: "Per-lane and total detected traffic volume across time windows." },
  { label: "Queue Length", unit: "meters behind stop line", desc: "Estimated spatial extent of stationary or slow-moving queues." },
  { label: "Average Waiting Time", unit: "seconds / vehicle", desc: "Tracked dwell duration before an approach clears the junction." },
  { label: "Traffic Density", unit: "percentage occupancy", desc: "Normalized approach saturation used by adaptive phase logic." },
  { label: "Signal Utilization", unit: "phase share %", desc: "Breakdown of green, pedestrian, and clearance time allocation." },
  { label: "Congestion Patterns", unit: "time-of-day trends", desc: "Recurring peak intervals and directional imbalance signatures." },
];

const FUTURE_SCOPE = [
  {
    title: "Automatic Emergency Vehicle Detection",
    desc: "Automated audio-visual recognition of ambulances and fire response vehicles to pre-clear corridors without manual operator input.",
  },
  {
    title: "Multi-Junction Coordination",
    desc: "Green-wave offset synchronization across adjacent intersections along arterial urban corridors.",
  },
  {
    title: "Predictive Traffic Analysis",
    desc: "Short-horizon forecasting models anticipating queue spikes before saturation occurs.",
  },
  {
    title: "Larger-Scale & Smart City Integration",
    desc: "Standards-compliant telemetry adapters for regional traffic management centers and field cabinets.",
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* B. Hero Section */}
      <section className="relative overflow-hidden border-b border-[#DADBE8] bg-[#E9E8F8] pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DADBE8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#25283A] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#F5B69E]" aria-hidden="true" />
              Adaptive Traffic Intelligence Prototype
            </div>
            <h1 className="mt-5 text-[clamp(2.35rem,4.8vw,4.5rem)] leading-[1.08] font-extrabold tracking-tight text-[#25283A]">
              Traffic Intelligence.
              <br />
              Built for Better Cities.
            </h1>
            <p className="mt-5 max-w-xl text-[clamp(1rem,1.4vw,1.125rem)] leading-relaxed text-[#686B7D]">
              An AI-powered adaptive traffic management platform that understands road conditions, analyzes congestion and helps make smarter signal decisions.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/dashboard">
                <Button variant="primary" size="lg">
                  Explore the Platform
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="secondary" size="lg">
                  See How It Works
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs font-medium text-[#686B7D]">
              Honest prototype scope: interactive 3D &amp; dashboard views run on clearly labelled demonstration data unless connected to your local FastAPI stream.
            </p>
          </div>

          <div className="lg:col-span-6">
            <Junction3DCanvas
              activePhase="NS_THROUGH"
              caption="Interactive 3D Intersection Concept (Prototype Simulation)"
            />
          </div>
        </div>
      </section>

      {/* C. Product Capability Strip */}
      <section className="border-b border-[#DADBE8] bg-white py-10">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {CAPABILITY_STRIP.map((item, idx) => {
            const Icon = item.icon;
            return (
              <MotionReveal key={item.title} delay={idx * 0.05}>
                <div className="flex h-full flex-col gap-2.5 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 p-5 transition-colors hover:border-[#8DB9F0] hover:bg-white">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8DB9F0]/25 text-[#25283A]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-bold text-[#25283A]">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-[#686B7D]">{item.desc}</p>
                </div>
              </MotionReveal>
            );
          })}
        </div>
      </section>

      {/* D. Problem Section */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-2xl">
              <Badge variant="peach">The Core Challenge</Badge>
              <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]">
                Fixed Signals Can&apos;t Understand Moving Traffic.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#686B7D]">
                Conventional traffic lights follow rigid preset timers. Even when one road leg sits empty and the perpendicular lane backs up, fixed cycles force unnecessary stops, long queues, and unresponsive pedestrian crossings.
              </p>
            </div>
          </MotionReveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <MotionReveal delay={0.05}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-[#DADBE8] bg-white p-6 sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-[#9294A5] uppercase">
                      Conventional Approach
                    </span>
                    <Badge variant="neutral">Static Timers</Badge>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[#25283A]">Fixed-Time Signal Cycle</h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#686B7D]">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D85C65]" />
                      Static 30s / 30s splits ignore uneven directional demand.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D85C65]" />
                      Empty lanes hold green time while heavy queues wait at red.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D85C65]" />
                      Limited responsiveness to changing pedestrian crosswalk demand.
                    </li>
                  </ul>
                </div>

                {/* Visual timeline bar comparison */}
                <div className="mt-6 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                  <p className="text-xs font-semibold text-[#686B7D]">Illustrative Fixed Allocation</p>
                  <div className="mt-2.5 flex h-8 w-full overflow-hidden rounded-xl border border-[#DADBE8] text-[11px] font-bold">
                    <div className="flex w-1/2 items-center justify-center bg-[#DADBE8] text-[#25283A]">
                      NS 30s (Underused)
                    </div>
                    <div className="flex w-1/2 items-center justify-center bg-[#F5B69E]/65 text-[#25283A]">
                      EW 30s (Queue Overflow)
                    </div>
                  </div>
                </div>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.1}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-[#8DB9F0] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(113,157,214,0.35)] sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-[#719DD6] uppercase">
                      JunctionIQ Approach
                    </span>
                    <Badge variant="blue">Demand-Responsive</Badge>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[#25283A]">Adaptive Signal Intelligence</h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#686B7D]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" aria-hidden="true" />
                      Vision pipeline measures real vehicle count and queue extent per leg.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" aria-hidden="true" />
                      Shifts green duration toward congested approaches within safety limits.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" aria-hidden="true" />
                      Balances pedestrian crossing phases and manual emergency priority safely.
                    </li>
                  </ul>
                </div>

                <div className="mt-6 rounded-2xl border border-[#8DB9F0]/60 bg-[#8DB9F0]/12 p-4">
                  <p className="text-xs font-semibold text-[#25283A]">Illustrative Adaptive Rebalancing</p>
                  <div className="mt-2.5 flex h-8 w-full overflow-hidden rounded-xl border border-[#8DB9F0] text-[11px] font-bold">
                    <div className="flex w-[28%] items-center justify-center bg-white text-[#25283A]">
                      NS 18s
                    </div>
                    <div className="flex w-[54%] items-center justify-center bg-[#8DB9F0] text-[#25283A]">
                      EW 38s (High Demand)
                    </div>
                    <div className="flex w-[18%] items-center justify-center bg-[#F5B69E] text-[#25283A]">
                      Ped 14s
                    </div>
                  </div>
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* E. Solution Section */}
      <section id="solution" className="border-y border-[#DADBE8] bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <Badge variant="blue">Unified Platform</Badge>
            <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]">
              Introducing Intelligent Traffic Management.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#686B7D]">
              JunctionIQ connects camera-based computer vision, multi-object tracking, queue estimation, and safety-checked signal control into one cohesive operational loop.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { title: "Perception Layer", desc: "YOLO & OpenCV detect vehicles and pedestrians by approach." },
                { title: "Density Engine", desc: "Tracks queue length, occupancy, and average waiting time." },
                { title: "Safety Validator", desc: "Blocks conflicting greens and enforces amber/clearance rules." },
                { title: "Control Center", desc: "Gives operators live state visibility, alerts, and reports." },
              ].map((block) => (
                <div key={block.title} className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                  <p className="text-sm font-bold text-[#25283A]">{block.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#686B7D]">{block.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#DADBE8] bg-[#E9E8F8]/60 p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#DADBE8] pb-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#719DD6] uppercase">Closed-Loop System</p>
                  <h3 className="mt-0.5 text-lg font-bold text-[#25283A]">Vision → Decision → Validation</h3>
                </div>
                <Badge variant="peach">Prototype Blueprint</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  { stage: "Input", label: "Intersection CCTV / Test Video Feed", tag: "Frame Stream" },
                  { stage: "Analyze", label: "YOLO Detection + ByteTrack IDs + Queue Math", tag: "Approach Metrics" },
                  { stage: "Decide", label: "Adaptive Green Duration Allocation", tag: "12s – 55s Bounds" },
                  { stage: "Verify", label: "Conflict Matrix & Amber Clearance Interlock", tag: "Safety First" },
                  { stage: "Monitor", label: "Dashboard Telemetry, Alerts & Audit Logs", tag: "Operator View" },
                ].map((row, idx) => (
                  <div
                    key={row.stage}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#DADBE8] bg-white px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#8DB9F0]/25 text-xs font-bold text-[#25283A]">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#719DD6] uppercase">{row.stage}</p>
                        <p className="text-sm font-semibold text-[#25283A]">{row.label}</p>
                      </div>
                    </div>
                    <span className="hidden rounded-full bg-[#F4F4FA] px-2.5 py-1 text-[11px] font-semibold text-[#686B7D] sm:inline-block">
                      {row.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. How It Works */}
      <section id="how-it-works" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-2xl">
              <Badge variant="blue">End-to-End Pipeline</Badge>
              <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]">
                Ten Stages from Camera Frame to Validated Signal.
              </h2>
              <p className="mt-3 text-base text-[#686B7D]">
                Select any stage below to trace how raw video becomes a safety-checked signal decision.
              </p>
            </div>
          </MotionReveal>
          <div className="mt-10">
            <HowItWorksPipeline />
          </div>
        </div>
      </section>

      {/* G. Core Features */}
      <section className="border-y border-[#DADBE8] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <Badge variant="peach">Platform Capabilities</Badge>
              <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]">
                Built for Detection, Timing, and Operational Oversight.
              </h2>
            </div>
            <Link href="/features">
              <Button variant="secondary" size="sm">
                View All Feature Details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <MotionReveal key={feature.title} delay={idx * 0.03}>
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/55 p-6 transition-all hover:border-[#8DB9F0] hover:bg-white">
                    <div>
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                          feature.accent === "peach"
                            ? "bg-[#F5B69E]/35 text-[#25283A]"
                            : "bg-[#8DB9F0]/25 text-[#25283A]"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#25283A]">{feature.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#686B7D]">{feature.desc}</p>
                    </div>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* H. Interactive Traffic Demonstration */}
      <section id="simulator" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <InteractiveSimulator />
        </div>
      </section>

      {/* I. Technology Section & J. Architecture Section */}
      <section className="border-y border-[#DADBE8] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <Badge variant="blue">Technology Stack</Badge>
              <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]">
                Grounded in Open Vision, FastAPI, and Embedded Signal Tooling.
              </h2>
            </div>
            <Link href="/technology">
              <Button variant="secondary" size="sm">
                Explore Technical Stack
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((item) => (
              <div
                key={item.name}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-5"
              >
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#719DD6] uppercase">
                    {item.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#25283A]">{item.name}</h3>
                  <p className="mt-1 text-sm text-[#686B7D]">{item.role}</p>
                </div>
                <Cpu className="h-5 w-5 shrink-0 text-[#9294A5]" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="mt-14">
            <h3 className="text-2xl font-bold tracking-tight text-[#25283A]">
              System Architecture Flow
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-[#686B7D]">
              Click any architectural layer to understand how computer vision, adaptive logic, safety interlocks, and hardware simulation connect.
            </p>
            <div className="mt-6">
              <InteractiveArchitectureDiagram />
            </div>
          </div>
        </div>
      </section>

      {/* K. Safety & Emergency Section */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-3xl border border-[#DADBE8] bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge variant="peach">Safety Validation Layer</Badge>
              <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold tracking-tight text-[#25283A]">
                Adaptive Logic Never Overrides Signal Safety.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#686B7D]">
                Every timing recommendation passes through deterministic safety rules before actuation. In the current prototype, emergency priority is triggered manually by an operator — automatic emergency vehicle recognition is planned future work.
              </p>
              <div className="mt-6 rounded-2xl border border-[#F5B69E] bg-[#F5B69E]/20 p-4 text-xs leading-relaxed text-[#25283A]">
                <strong>Prototype Transparency:</strong> Automatic ambulance detection is future scope. Emergency signal priority is currently operator-initiated with conflict validation.
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                { icon: Lock, title: "Conflicting Movement Prevention", desc: "Interlock matrix strictly forbids opposing greens at all times." },
                { icon: Timer, title: "Min & Max Green Bounds", desc: "Enforces configurable minimum green (e.g. 12s) and maximum cap (e.g. 55s)." },
                { icon: Activity, title: "Amber & Clearance Intervals", desc: "Mandatory amber and all-red clearance buffers between every phase change." },
                { icon: Footprints, title: "Pedestrian Crossing Protection", desc: "All-way pedestrian intervals lock conflicting vehicle legs to red." },
                { icon: Radio, title: "Manual Emergency Priority", desc: "Authorized operators can request a priority corridor with audit logging." },
                { icon: ShieldCheck, title: "Safe Phase Transitions", desc: "Graceful step-down from active movement instead of abrupt signal jumps." },
              ].map((rule) => {
                const Icon = rule.icon;
                return (
                  <div key={rule.title} className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#25283A]">
                      <Icon className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                      {rule.title}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#686B7D]">{rule.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* L. Evaluation Metrics & M. Future Scope */}
      <section className="border-t border-[#DADBE8] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <Badge variant="blue">Observable Telemetry</Badge>
            <h2 className="mt-3 text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#25283A]">
              What JunctionIQ Measures
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#686B7D]">
              The evaluation framework tracks concrete intersection indicators without fabricating artificial improvement percentages.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {EVALUATION_METRICS.map((metric) => (
                <div key={metric.label} className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#25283A]">{metric.label}</h3>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#686B7D] border border-[#DADBE8]">
                      {metric.unit}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#686B7D]">{metric.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 rounded-3xl border border-[#DADBE8] bg-[#E9E8F8]/55 p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Badge variant="peach">Future Scope — Planned Enhancements</Badge>
                <h2 className="mt-2 text-2xl font-bold text-[#25283A] sm:text-3xl">
                  Roadmap Beyond the Single-Junction Prototype
                </h2>
              </div>
              <Sparkles className="h-6 w-6 text-[#719DD6]" aria-hidden="true" />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {FUTURE_SCOPE.map((item) => (
                <div key={item.title} className="rounded-2xl border border-[#DADBE8] bg-white p-5">
                  <span className="text-[11px] font-bold tracking-wide text-[#9294A5] uppercase">
                    Future Enhancement
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#25283A]">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-[#686B7D]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* N. Final CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#8DB9F0] bg-white px-6 py-12 text-center shadow-[0_20px_44px_-24px_rgba(37,40,58,0.18)] sm:px-12">
            <Badge variant="blue">Ready to Inspect</Badge>
            <h2 className="mt-4 text-[clamp(1.9rem,3.5vw,3rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
              Make Every Signal More Intelligent.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-[#686B7D]">
              Sign in to the JunctionIQ control center to explore live demonstration telemetry, approach analytics, alert workflows, and safety-checked signal simulation.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link href="/dashboard">
                <Button variant="primary" size="lg">
                  Explore JunctionIQ
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="secondary" size="lg">
                  Contact Prototype Team
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
