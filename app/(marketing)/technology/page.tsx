import { Cpu, Database, Network, Shield, Video } from "lucide-react";
import { InteractiveArchitectureDiagram } from "@/components/landing/workflow-and-architecture";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Technology Stack",
};

const STACK_GROUPS = [
  {
    icon: Video,
    title: "Computer Vision & Tracking",
    items: [
      { name: "Python", desc: "Primary orchestration language for inference pipelines and control workers." },
      { name: "YOLO", desc: "Real-time object detection for vehicles and pedestrians across intersection ROIs." },
      { name: "OpenCV", desc: "Camera stream decoding, perspective zones, and stop-line geometry processing." },
      { name: "ByteTrack", desc: "Multi-object association keeping IDs stable across occlusions and frames." },
    ],
  },
  {
    icon: Database,
    title: "Backend, APIs & Persistence",
    items: [
      { name: "FastAPI", desc: "Typed REST endpoints, Pydantic validation, JWT authentication, and WebSocket telemetry." },
      { name: "SQLAlchemy & PostgreSQL", desc: "Relational persistence for junctions, alerts, settings, and operator audit logs." },
    ],
  },
  {
    icon: Network,
    title: "Hardware & Simulation Interfaces",
    items: [
      { name: "MQTT", desc: "Pub/sub messaging transport between the adaptive controller and edge signal nodes." },
      { name: "ESP32", desc: "Prototype microcontroller interface driving physical LED signal indicators when connected." },
      { name: "SUMO (Optional)", desc: "Microscopic traffic simulation environment for testing adaptive timing scenarios." },
    ],
  },
  {
    icon: Cpu,
    title: "Frontend Control Center",
    items: [
      { name: "Next.js (App Router) & TypeScript", desc: "Modular web interface separating marketing, auth, and operational dashboard views." },
      { name: "React Three Fiber & Three.js", desc: "Lightweight stylized 3D junction visualization with graceful 2D fallback." },
      { name: "Recharts & TanStack Query", desc: "Interactive trend charts, approach comparisons, and resilient API/demo state caching." },
    ],
  },
];

export default function TechnologyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="blue">Technical Architecture</Badge>
        <h1 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight text-[#25283A]">
          Modular Stack Built for Perception, Validation, and Control.
        </h1>
        <p className="mt-3 text-base text-[#686B7D]">
          JunctionIQ separates computer vision inference, adaptive timing logic, safety interlocks, and operator visualization so each layer can be tested independently.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {STACK_GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <div key={group.title} className="rounded-3xl border border-[#DADBE8] bg-white p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8DB9F0]/22 text-[#25283A]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-[#25283A]">{group.title}</h2>
              </div>
              <div className="mt-5 space-y-3">
                {group.items.map((item) => (
                  <div key={item.name} className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 p-4">
                    <p className="text-sm font-bold text-[#25283A]">{item.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#686B7D]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-14">
        <div className="mb-5 flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#719DD6]" />
          <h2 className="text-2xl font-bold text-[#25283A]">Interactive End-to-End Flow</h2>
        </div>
        <InteractiveArchitectureDiagram />
      </div>
    </div>
  );
}
