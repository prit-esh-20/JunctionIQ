import type {
  ActivityLogItem,
  AlertItem,
  AnalyticsResponse,
  DemoSimulationScenario,
  Junction,
  ReportSummaryResponse,
  SignalStateResponse,
  SystemSettingsConfig,
  TrafficOverview,
} from "@/types";

export const DEMO_SCENARIOS: Record<DemoSimulationScenario["id"], DemoSimulationScenario> = {
  balanced: {
    id: "balanced",
    label: "Balanced Traffic",
    description: "Even vehicle arrival across all four approaches with moderate pedestrian crossings.",
    activePhase: "NS_THROUGH",
    greenDurationSec: 26,
    pedestrianState: "WAIT",
    approaches: [
      { direction: "North", vehicle_count: 11, pedestrian_count: 3, queue_length_m: 18.4, density_pct: 44, avg_wait_sec: 19.2, signal_color: "green" },
      { direction: "South", vehicle_count: 10, pedestrian_count: 2, queue_length_m: 16.8, density_pct: 41, avg_wait_sec: 18.5, signal_color: "green" },
      { direction: "East", vehicle_count: 9, pedestrian_count: 3, queue_length_m: 15.2, density_pct: 37, avg_wait_sec: 20.4, signal_color: "red" },
      { direction: "West", vehicle_count: 10, pedestrian_count: 2, queue_length_m: 16.5, density_pct: 39, avg_wait_sec: 21.0, signal_color: "red" },
    ],
  },
  heavy_north: {
    id: "heavy_north",
    label: "Heavy North Traffic",
    description: "Concentrated inbound queue from the North corridor; adaptive phase extends North–South green allocation.",
    activePhase: "NS_THROUGH",
    greenDurationSec: 44,
    pedestrianState: "WAIT",
    approaches: [
      { direction: "North", vehicle_count: 24, pedestrian_count: 4, queue_length_m: 41.2, density_pct: 84, avg_wait_sec: 29.5, signal_color: "green" },
      { direction: "South", vehicle_count: 13, pedestrian_count: 2, queue_length_m: 21.0, density_pct: 52, avg_wait_sec: 20.1, signal_color: "green" },
      { direction: "East", vehicle_count: 7, pedestrian_count: 2, queue_length_m: 12.1, density_pct: 29, avg_wait_sec: 24.6, signal_color: "red" },
      { direction: "West", vehicle_count: 6, pedestrian_count: 1, queue_length_m: 10.4, density_pct: 24, avg_wait_sec: 22.8, signal_color: "red" },
    ],
  },
  heavy_east: {
    id: "heavy_east",
    label: "Heavy East Traffic",
    description: "High eastbound queue density triggers a phase switch and elongated green interval for East–West flow.",
    activePhase: "EW_THROUGH",
    greenDurationSec: 42,
    pedestrianState: "WAIT",
    approaches: [
      { direction: "North", vehicle_count: 8, pedestrian_count: 2, queue_length_m: 13.8, density_pct: 32, avg_wait_sec: 23.4, signal_color: "red" },
      { direction: "South", vehicle_count: 7, pedestrian_count: 2, queue_length_m: 12.0, density_pct: 28, avg_wait_sec: 22.0, signal_color: "red" },
      { direction: "East", vehicle_count: 23, pedestrian_count: 5, queue_length_m: 39.4, density_pct: 81, avg_wait_sec: 28.9, signal_color: "green" },
      { direction: "West", vehicle_count: 14, pedestrian_count: 3, queue_length_m: 23.5, density_pct: 54, avg_wait_sec: 20.7, signal_color: "green" },
    ],
  },
  all_high: {
    id: "all_high",
    label: "High Traffic Across All Approaches",
    description: "Peak-demand congestion across all four legs with elevated pedestrian waiting counts and bounded cycle rotation.",
    activePhase: "PEDESTRIAN_ALL",
    greenDurationSec: 16,
    pedestrianState: "CROSSING",
    approaches: [
      { direction: "North", vehicle_count: 22, pedestrian_count: 6, queue_length_m: 38.0, density_pct: 82, avg_wait_sec: 34.1, signal_color: "red" },
      { direction: "South", vehicle_count: 19, pedestrian_count: 5, queue_length_m: 33.4, density_pct: 76, avg_wait_sec: 31.8, signal_color: "red" },
      { direction: "East", vehicle_count: 21, pedestrian_count: 5, queue_length_m: 36.2, density_pct: 79, avg_wait_sec: 33.0, signal_color: "red" },
      { direction: "West", vehicle_count: 18, pedestrian_count: 6, queue_length_m: 30.8, density_pct: 72, avg_wait_sec: 30.4, signal_color: "red" },
    ],
  },
};

export const DEMO_JUNCTIONS: Junction[] = [
  {
    id: "demo-j1",
    name: "Demo Junction 01 — Four-Way Prototype",
    location: "Configured Demonstration Intersection (Simulated CCTV)",
    status: "simulation",
    is_demo: true,
    active_phase: "NS_THROUGH",
    signal_state: "ADAPTIVE_SIM",
    density_level: "Moderate",
    vehicle_count: 46,
    pedestrian_count: 11,
    avg_wait_seconds: 23.4,
    min_green_sec: 12,
    max_green_sec: 55,
    amber_sec: 3,
    clearance_sec: 2,
    updated_at: new Date().toISOString(),
    approaches: DEMO_SCENARIOS.balanced.approaches,
  },
  {
    id: "demo-j2",
    name: "Demo Junction 02 — High-Density North Corridor",
    location: "SUMO / Synthetic Scenario Node (Demonstration)",
    status: "simulation",
    is_demo: true,
    active_phase: "EW_THROUGH",
    signal_state: "ADAPTIVE_SIM",
    density_level: "Elevated",
    vehicle_count: 68,
    pedestrian_count: 14,
    avg_wait_seconds: 31.8,
    min_green_sec: 15,
    max_green_sec: 60,
    amber_sec: 3,
    clearance_sec: 2,
    updated_at: new Date(Date.now() - 120_000).toISOString(),
    approaches: DEMO_SCENARIOS.heavy_east.approaches,
  },
  {
    id: "demo-j3",
    name: "Demo Junction 03 — Pedestrian Crosswalk Focus",
    location: "Offline Video Testbench (Demonstration)",
    status: "standby",
    is_demo: true,
    active_phase: "PEDESTRIAN_ALL",
    signal_state: "STANDBY_SIM",
    density_level: "Low",
    vehicle_count: 22,
    pedestrian_count: 19,
    avg_wait_seconds: 16.2,
    min_green_sec: 10,
    max_green_sec: 45,
    amber_sec: 3,
    clearance_sec: 2,
    updated_at: new Date(Date.now() - 480_000).toISOString(),
    approaches: DEMO_SCENARIOS.all_high.approaches,
  },
];

export const DEMO_OVERVIEW: TrafficOverview = {
  is_demo: true,
  controller_connected: false,
  system_status: "Demonstration Mode (Backend/Hardware Optional)",
  kpis: {
    total_vehicles_detected: 136,
    current_traffic_density: "Moderate",
    avg_waiting_time_sec: 23.8,
    active_alerts: 3,
  },
  primary_junction: DEMO_JUNCTIONS[0],
  phase_timeline: [
    { time: "15:10", phase: "NS_THROUGH", duration_sec: 32, mode: "Adaptive Sim" },
    { time: "15:15", phase: "PEDESTRIAN_ALL", duration_sec: 14, mode: "Demand Trigger" },
    { time: "15:20", phase: "EW_THROUGH", duration_sec: 28, mode: "Adaptive Sim" },
    { time: "15:25", phase: "NS_THROUGH", duration_sec: 36, mode: "Adaptive Sim" },
    { time: "15:30", phase: "EW_THROUGH", duration_sec: 25, mode: "Adaptive Sim" },
  ],
};

export const DEMO_SIGNAL_STATE: SignalStateResponse = {
  is_demo: true,
  controller_connected: false,
  junction: DEMO_JUNCTIONS[0],
  remaining_green_sec: 18,
  safety_interlocks: {
    conflict_matrix_enforced: true,
    min_green_sec: 12,
    max_green_sec: 55,
    amber_sec: 3,
    clearance_sec: 2,
  },
  sequence: ["NS_THROUGH", "AMBER_CLEARANCE", "EW_THROUGH", "AMBER_CLEARANCE", "PEDESTRIAN_ALL"],
};

export const DEMO_ALERTS: AlertItem[] = [
  {
    id: "demo-al-101",
    junction_id: "demo-j1",
    junction_name: "Demo Junction 01 — Four-Way Prototype",
    category: "high_congestion",
    severity: "warning",
    title: "Elevated Northbound Queue (Demo Scenario)",
    description: "Simulated vehicle queue exceeded 32 m on North approach during demonstration playback.",
    status: "open",
    is_demo: true,
    created_at: new Date(Date.now() - 11 * 60_000).toISOString(),
  },
  {
    id: "demo-al-102",
    junction_id: "demo-j1",
    junction_name: "Demo Junction 01 — Four-Way Prototype",
    category: "pedestrian_crossing",
    severity: "info",
    title: "Pedestrian Demand Triggered (Demo)",
    description: "11 pedestrians detected at West crosswalk wait zone; adaptive pedestrian interval queued.",
    status: "acknowledged",
    is_demo: true,
    created_at: new Date(Date.now() - 28 * 60_000).toISOString(),
  },
  {
    id: "demo-al-103",
    junction_id: "demo-j2",
    junction_name: "Demo Junction 02 — High-Density North Corridor",
    category: "stop_line_violation",
    severity: "warning",
    title: "Stop-Line Crossing Event (Demo Clip)",
    description: "Tracked bounding box crossed stop-line polygon during amber clearance interval in test video.",
    status: "open",
    is_demo: true,
    created_at: new Date(Date.now() - 45 * 60_000).toISOString(),
  },
  {
    id: "demo-al-104",
    junction_id: "demo-j1",
    junction_name: "Demo Junction 01 — Four-Way Prototype",
    category: "system_connection_failure",
    severity: "info",
    title: "Hardware Controller Not Connected",
    description: "ESP32 / MQTT signal controller is running in software simulation mode; live field actuation disabled.",
    status: "open",
    is_demo: true,
    created_at: new Date(Date.now() - 120 * 60_000).toISOString(),
  },
];

export const DEMO_ACTIVITY: ActivityLogItem[] = [
  {
    id: "act-4",
    category: "config",
    actor: "Aarav Mehta",
    action: "Verified Safety Timing Bounds",
    details: "Confirmed min_green=12s, max_green=55s, amber=3s, clearance=2s.",
    junction_id: "demo-j1",
    created_at: new Date(Date.now() - 7 * 60_000).toISOString(),
  },
  {
    id: "act-3",
    category: "alert",
    actor: "Aarav Mehta",
    action: "Acknowledged Pedestrian Demand Event",
    details: "Verified demo pedestrian crossing trigger at West crosswalk.",
    junction_id: "demo-j1",
    created_at: new Date(Date.now() - 14 * 60_000).toISOString(),
  },
  {
    id: "act-2",
    category: "signal",
    actor: "Adaptive Controller (Sim)",
    action: "Extended NS_THROUGH Green Interval",
    details: "Simulated adaptive allocation extended North-South phase to 34s based on queue density.",
    junction_id: "demo-j1",
    created_at: new Date(Date.now() - 19 * 60_000).toISOString(),
  },
  {
    id: "act-1",
    category: "system",
    actor: "JunctionIQ Engine",
    action: "Initialized Demonstration Environment",
    details: "Loaded demo junction profiles and simulated CV telemetry stream (no physical hardware connected).",
    junction_id: "demo-j1",
    created_at: new Date(Date.now() - 120 * 60_000).toISOString(),
  },
];

export function buildDemoAnalytics(range: string, approach: string): AnalyticsResponse {
  const mult = range === "1h" ? 0.4 : range === "6h" ? 0.75 : range === "7d" ? 1.45 : 1.0;
  const appFactor =
    approach === "North"
      ? 0.31
      : approach === "South"
        ? 0.25
        : approach === "East"
          ? 0.24
          : approach === "West"
            ? 0.2
            : 1.0;

  const baseTrends = [
    { slot: "06:00", vehicles: 95, waitSec: 14.2, queueM: 11.4, pedestrians: 12 },
    { slot: "08:00", vehicles: 210, waitSec: 28.5, queueM: 26.8, pedestrians: 34 },
    { slot: "10:00", vehicles: 164, waitSec: 21.0, queueM: 19.2, pedestrians: 26 },
    { slot: "12:00", vehicles: 178, waitSec: 23.4, queueM: 21.5, pedestrians: 38 },
    { slot: "14:00", vehicles: 156, waitSec: 19.8, queueM: 17.6, pedestrians: 24 },
    { slot: "16:00", vehicles: 202, waitSec: 26.9, queueM: 24.9, pedestrians: 31 },
    { slot: "18:00", vehicles: 228, waitSec: 31.2, queueM: 29.4, pedestrians: 42 },
    { slot: "20:00", vehicles: 134, waitSec: 17.6, queueM: 14.1, pedestrians: 19 },
  ];

  const byApproach = [
    { approach: "North", densityPct: 62, vehicles: Math.round(420 * mult), avgWaitSec: 25.4 },
    { approach: "South", densityPct: 51, vehicles: Math.round(348 * mult), avgWaitSec: 21.2 },
    { approach: "East", densityPct: 47, vehicles: Math.round(312 * mult), avgWaitSec: 23.8 },
    { approach: "West", densityPct: 39, vehicles: Math.round(265 * mult), avgWaitSec: 18.9 },
  ];

  return {
    is_demo: true,
    range,
    approach,
    trends: baseTrends.map((t) => ({
      ...t,
      vehicles: Math.round(t.vehicles * mult * appFactor),
    })),
    by_approach: approach === "All" ? byApproach : byApproach.filter((b) => b.approach === approach),
    phase_distribution: [
      { phase: "NS_THROUGH", sharePct: 44, avgDurationSec: 33 },
      { phase: "EW_THROUGH", sharePct: 36, avgDurationSec: 27 },
      { phase: "PEDESTRIAN_ALL", sharePct: 12, avgDurationSec: 14 },
      { phase: "CLEARANCE_AMBER", sharePct: 8, avgDurationSec: 5 },
    ],
  };
}

export const DEMO_REPORT_SUMMARY: ReportSummaryResponse = {
  is_demo: true,
  date_from: "2026-12-02",
  date_to: "2026-12-09",
  summary: {
    total_observed_vehicles: 1345,
    mean_wait_time_sec: 23.8,
    peak_period: "17:30 - 18:45 (Demo Profile)",
    total_alerts_logged: 4,
    configured_junctions: 3,
  },
  approaches: [
    { approach: "North", vehicles: 420, avg_queue_m: 24.5, avg_wait_sec: 25.4, congestion_index: "Elevated" },
    { approach: "South", vehicles: 348, avg_queue_m: 19.2, avg_wait_sec: 21.2, congestion_index: "Moderate" },
    { approach: "East", vehicles: 312, avg_queue_m: 18.6, avg_wait_sec: 23.8, congestion_index: "Moderate" },
    { approach: "West", vehicles: 265, avg_queue_m: 14.8, avg_wait_sec: 18.9, congestion_index: "Low" },
  ],
  alerts_breakdown: [
    { category: "high_congestion", count: 1 },
    { category: "pedestrian_crossing", count: 1 },
    { category: "stop_line_violation", count: 1 },
    { category: "system_connection_failure", count: 1 },
  ],
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettingsConfig = {
  data_source_mode: "demo",
  primary_junction_id: "demo-j1",
  refresh_interval_sec: 5,
  notify_congestion: true,
  notify_violations: true,
  notify_system_health: true,
  min_green_sec: 12,
  max_green_sec: 55,
  amber_sec: 3,
  clearance_sec: 2,
};
