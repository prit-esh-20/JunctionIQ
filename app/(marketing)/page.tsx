import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Footprints,
  Layers,
  ShieldCheck,
  Timer,
  TrafficCone,
} from "lucide-react";
import { InteractiveSimulator } from "@/components/landing/interactive-simulator";
import { MotionReveal } from "@/components/landing/motion-reveal";
import { HowItWorksFlow, TechnologyArchitecture } from "@/components/landing/workflow-and-architecture";
import { Junction3DCanvas } from "@/components/three/junction-3d-canvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CAPABILITIES = [
  {
    icon: Camera,
    title: "AI-Based Vehicle Detection",
    status: "Integration-ready",
    description:
      "Per-approach vehicle and pedestrian detection is the intended perception layer. This build runs on the simulation path until a camera feed is connected.",
    accent: "blue",
  },
  {
    icon: TrafficCone,
    title: "Adaptive Traffic Signal Control",
    status: "Live in simulation",
    description:
      "Green time scales with observed demand while respecting minimum and maximum green, amber, and clearance bounds.",
    accent: "peach",
  },
  {
    icon: Footprints,
    title: "Pedestrian Priority Management",
    status: "Simulation",
    description:
      "Pedestrian demand influences phase selection and protected all-way crossing intervals.",
    accent: "blue",
  },
  {
    icon: BarChart3,
    title: "Traffic Analytics & Monitoring",
    status: "Demo dataset",
    description:
      "Analytics, alerts, and CSV exports run on clearly labelled demonstration data stored in the backend — not real-world measurements.",
    accent: "peach",
  },
  {
    icon: AlertTriangle,
    title: "Emergency Vehicle Prioritization",
    status: "Manual today",
    description:
      "Operators can request a conflict-checked priority phase. Automatic siren and vision detection remain planned.",
    accent: "blue",
  },
];

const MEASURED_SIGNALS = [
  {
    label: "Vehicle count",
    unit: "per approach",
    description: "Observed volume by lane and direction.",
  },
  {
    label: "Queue length",
    unit: "metres",
    description: "Estimated stopped queue behind the stop line.",
  },
  {
    label: "Average wait",
    unit: "seconds",
    description: "Dwell time before an approach clears.",
  },
  {
    label: "Demand score",
    unit: "0–100",
    description: "Normalized pressure used by the controller.",
  },
  {
    label: "Allocated green",
    unit: "seconds",
    description: "Green time assigned to the active phase, bounded by min / max limits.",
  },
];

const SCOPE_COLUMNS = [
  {
    title: "Live in this prototype",
    icon: CheckCircle2,
    items: [
      "JWT-protected operator dashboard",
      "Database-backed junction records, alerts, and activity log",
      "Interactive 2D / 3D adaptive simulation",
      "Manual emergency priority with conflict checks",
    ],
  },
  {
    title: "Integration-ready / planned",
    icon: Layers,
    items: [
      "Camera-based vehicle and pedestrian detection",
      "Automatic emergency vehicle recognition",
      "Physical signal-controller integration",
      "Multi-junction green-wave coordination",
    ],
  },
];

const SAFETY_CHECKS = [
  "Conflicting greens blocked",
  "Min / max green enforced",
  "Amber + all-red clearance",
  "Every transition audited",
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

      {/* Section 01: The Problem */}
      <section
        id="problem"
        aria-labelledby="problem-heading"
        className="scroll-mt-24 border-b border-[#DADBE8] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-3xl">
              <Badge variant="peach">01 · The Problem</Badge>
              <h2
                id="problem-heading"
                className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
              >
                Fixed-time signals cannot respond to real traffic.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#686B7D]">
                Conventional signals run preset cycles regardless of demand, so empty lanes keep green while queued
                approaches wait. JunctionIQ replaces the fixed split with a demand-responsive loop that stays inside
                safety limits.
              </p>
            </div>
          </MotionReveal>

          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            <MotionReveal delay={0.05}>
              <div className="h-full rounded-3xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-[#9294A5]" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#25283A]">Fixed-time cycle</h3>
                  </div>
                  <Badge variant="neutral">Static split</Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#686B7D]">
                  Preset green splits ignore uneven demand. Empty lanes hold time while the busiest approach queues.
                </p>
                <div className="mt-5 rounded-2xl border border-[#DADBE8] bg-white p-3">
                  <div className="flex h-8 w-full overflow-hidden rounded-xl border border-[#DADBE8] text-[11px] font-bold">
                    <div className="flex w-1/2 items-center justify-center bg-[#DADBE8] text-[#25283A]">NS 30s</div>
                    <div className="flex w-1/2 items-center justify-center bg-[#F5B69E]/65 text-[#25283A]">EW 30s</div>
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-[#686B7D]">Equal allocation, unequal demand.</p>
                </div>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.1}>
              <div className="h-full rounded-3xl border border-[#8DB9F0] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(113,157,214,0.35)] sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#3C9B75]" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#25283A]">Demand-responsive control</h3>
                  </div>
                  <Badge variant="blue">JunctionIQ</Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#686B7D]">
                  Measured demand shifts green toward the queue while pedestrian, amber, and clearance time stay
                  protected.
                </p>
                <div className="mt-5 rounded-2xl border border-[#8DB9F0]/60 bg-[#8DB9F0]/12 p-3">
                  <div className="flex h-8 w-full overflow-hidden rounded-xl border border-[#8DB9F0] text-[11px] font-bold">
                    <div className="flex w-[28%] items-center justify-center bg-white text-[#25283A]">NS 18s</div>
                    <div className="flex w-[54%] items-center justify-center bg-[#8DB9F0] text-[#25283A]">EW 38s</div>
                    <div className="flex w-[18%] items-center justify-center bg-[#F5B69E] text-[#25283A]">Ped 14s</div>
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-[#686B7D]">
                    Illustrative rebalancing within safety bounds.
                  </p>
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Section 02: How JunctionIQ Works */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="scroll-mt-24 py-16 sm:py-24"
      >
        <span id="solution" className="block scroll-mt-24" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <Badge variant="blue">02 · How JunctionIQ Works</Badge>
                <h2
                  id="how-heading"
                  className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
                >
                  From detection to a validated signal decision.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#686B7D]">
                  Four connected stages turn observed demand into a safe, bounded signal response.
                </p>
              </div>
              <div className="flex w-fit items-center gap-2 rounded-full border border-[#DADBE8] bg-white px-3.5 py-2 text-xs font-semibold text-[#686B7D]">
                <ShieldCheck className="h-4 w-4 text-[#3C9B75]" aria-hidden="true" />
                Safety checks on every transition
              </div>
            </div>
          </MotionReveal>

          <div className="mt-10">
            <HowItWorksFlow />
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {SAFETY_CHECKS.map((check) => (
              <div
                key={check}
                className="flex items-center gap-2 rounded-xl border border-[#DADBE8] bg-white px-3 py-2 text-xs font-semibold text-[#686B7D]"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#3C9B75]" aria-hidden="true" />
                {check}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03: Interactive Traffic Simulator */}
      <section
        id="simulator"
        aria-labelledby="simulator-heading"
        className="scroll-mt-24 border-y border-[#DADBE8] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <Badge variant="peach">03 · Interactive Simulator</Badge>
                <h2
                  id="simulator-heading"
                  className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
                >
                  See the controller think in real time.
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#686B7D]">
                  Run eight traffic scenarios, switch between 2D and 3D, and watch green time shift toward the busiest
                  approaches. Every decision is generated by the same bounded adaptive logic used in the simulation
                  path.
                </p>
              </div>
              <div className="lg:col-span-4">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "8", label: "scenarios" },
                    { value: "2D/3D", label: "views" },
                    { value: "Live", label: "telemetry" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] px-3 py-3 text-center"
                    >
                      <p className="text-base font-extrabold text-[#25283A]">{stat.value}</p>
                      <p className="text-[11px] font-medium text-[#686B7D]">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.05}>
            <div className="mt-8 rounded-[2rem] border border-[#DADBE8] bg-[#F4F4FA] p-2.5 sm:p-4">
              <InteractiveSimulator />
            </div>
          </MotionReveal>

          <MotionReveal delay={0.1}>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: "Pick a scenario",
                  text: "Choose Heavy North, Dynamic Shift, Blocked Exit, or another demand pattern.",
                },
                {
                  title: "Watch the controller",
                  text: "Follow phase changes, demand scores, and allocated green in real time.",
                },
                {
                  title: "Inspect the metrics",
                  text: "Compare queue length, waiting time, and demand across all four approaches.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-[#DADBE8] bg-white p-4">
                  <p className="text-sm font-bold text-[#25283A]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#686B7D]">{item.text}</p>
                </div>
              ))}
            </div>
          </MotionReveal>

          <MotionReveal delay={0.15}>
            <div className="mt-6 flex flex-col items-stretch gap-2 rounded-2xl border border-[#8DB9F0]/60 bg-[#8DB9F0]/10 p-4 sm:flex-row sm:items-center">
              <span className="text-xs font-bold text-[#25283A]">How density changes the decision</span>
              <span className="hidden h-4 w-px bg-[#8DB9F0]/60 sm:block" aria-hidden="true" />
              <div className="flex flex-1 flex-wrap items-center gap-2 text-xs font-semibold text-[#686B7D]">
                <span className="rounded-full border border-[#DADBE8] bg-white px-2.5 py-1 text-[#25283A]">
                  Higher demand
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9294A5]" aria-hidden="true" />
                <span className="rounded-full border border-[#DADBE8] bg-white px-2.5 py-1 text-[#25283A]">
                  Higher demand score
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9294A5]" aria-hidden="true" />
                <span className="rounded-full border border-[#DADBE8] bg-white px-2.5 py-1 text-[#25283A]">
                  Longer green, within bounds
                </span>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Section 04: Core Capabilities */}
      <section
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="scroll-mt-24 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <Badge variant="blue">04 · Core Capabilities</Badge>
                <h2
                  id="capabilities-heading"
                  className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
                >
                  Five capabilities, one operating loop.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#686B7D]">
                  Perception, adaptive control, pedestrian safety, analytics, and emergency priority — grouped without
                  duplicate feature cards.
                </p>
              </div>
              <Link href="/features">
                <Button variant="secondary" size="sm">
                  View detailed capabilities
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </MotionReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {CAPABILITIES.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <MotionReveal key={capability.title} delay={index * 0.04}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#DADBE8] bg-white p-5 transition-all hover:border-[#8DB9F0] hover:shadow-[0_14px_30px_-22px_rgba(37,40,58,0.25)]">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          capability.accent === "peach"
                            ? "bg-[#F5B69E]/35 text-[#25283A]"
                            : "bg-[#8DB9F0]/25 text-[#25283A]"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge variant={capability.accent === "peach" ? "peach" : "blue"}>
                        {capability.status}
                      </Badge>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#25283A]">{capability.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#686B7D]">{capability.description}</p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 05: Technology & Architecture */}
      <section
        id="technology"
        aria-labelledby="technology-heading"
        className="scroll-mt-24 border-y border-[#DADBE8] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <Badge variant="blue">05 · Technology &amp; Architecture</Badge>
                <h2
                  id="technology-heading"
                  className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
                >
                  A compact stack built for real-time decisions.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#686B7D]">
                  The project&apos;s actual stack, grouped by role, with a simple path from input to dashboard.
                </p>
              </div>
              <Link href="/technology">
                <Button variant="secondary" size="sm">
                  Explore technical details
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </MotionReveal>

          <div className="mt-10">
            <TechnologyArchitecture />
          </div>
        </div>
      </section>

      {/* Section 06: Performance & System Overview */}
      <section
        id="overview"
        aria-labelledby="overview-heading"
        className="scroll-mt-24 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-3xl">
              <Badge variant="peach">06 · Performance &amp; System Overview</Badge>
              <h2
                id="overview-heading"
                className="mt-3 text-[clamp(1.85rem,3.2vw,2.9rem)] leading-tight font-bold tracking-tight text-[#25283A]"
              >
                Measured signals, honest scope.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#686B7D]">
                JunctionIQ reports only what it can observe: counts, queues, waiting time, demand, and allocated
                green. It does not publish traffic-reduction percentages or accuracy claims that have not been
                measured.
              </p>
            </div>
          </MotionReveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {MEASURED_SIGNALS.map((signal, index) => (
              <MotionReveal key={signal.label} delay={index * 0.04}>
                <div className="h-full rounded-2xl border border-[#DADBE8] bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#25283A]">{signal.label}</h3>
                    <span className="rounded-full border border-[#DADBE8] bg-[#F4F4FA] px-2 py-0.5 text-[10px] font-semibold text-[#686B7D]">
                      {signal.unit}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#686B7D]">{signal.description}</p>
                </div>
              </MotionReveal>
            ))}
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {SCOPE_COLUMNS.map((column, index) => {
              const Icon = column.icon;
              return (
                <MotionReveal key={column.title} delay={0.05 + index * 0.05}>
                  <div className="h-full rounded-3xl border border-[#DADBE8] bg-white p-6">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          index === 0
                            ? "bg-[#3C9B75]/12 text-[#276B50]"
                            : "bg-[#F5B69E]/30 text-[#25283A]"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-bold text-[#25283A]">{column.title}</h3>
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {column.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#686B7D]">
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                              index === 0 ? "bg-[#3C9B75]" : "bg-[#D99A42]"
                            }`}
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </MotionReveal>
              );
            })}
          </div>

          <MotionReveal delay={0.1}>
            <p className="mt-6 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 px-4 py-3 text-xs leading-relaxed text-[#686B7D]">
              Simulation-derived values are labelled in the dashboard. Real-world measurements require a connected data
              source; this prototype does not claim municipal deployment or measured time savings.
            </p>
          </MotionReveal>
        </div>
      </section>

      {/* Section 07: Final CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#8DB9F0] bg-white px-6 py-12 text-center shadow-[0_20px_44px_-24px_rgba(37,40,58,0.18)] sm:px-12">
            <Badge variant="blue">Ready to Inspect</Badge>
            <h2 className="mt-4 text-[clamp(1.9rem,3.5vw,3rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
              Make Every Signal More Intelligent.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-[#686B7D]">
              Open the operator dashboard to explore stored junction records, adaptive simulation, alerts, and safety-checked
              signal control.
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
