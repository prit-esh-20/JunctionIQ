export type ApproachDirection = "North" | "South" | "East" | "West";

export type SignalColor = "green" | "amber" | "red";

export type SignalPhaseId =
  | "NS_THROUGH"
  | "EW_THROUGH"
  | "PEDESTRIAN_ALL"
  | "EMERGENCY_NORTH"
  | "EMERGENCY_EAST"
  | "AMBER_CLEARANCE";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  organization: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ApproachMetric {
  direction: ApproachDirection;
  vehicle_count: number;
  pedestrian_count: number;
  queue_length_m: number;
  density_pct: number;
  avg_wait_sec: number;
  signal_color: SignalColor;
}

export interface Junction {
  id: string;
  name: string;
  location: string;
  status: "simulation" | "standby" | "offline" | string;
  is_demo: boolean;
  active_phase: SignalPhaseId | string;
  signal_state: string;
  density_level: "Low" | "Moderate" | "Elevated" | "High" | string;
  vehicle_count: number;
  pedestrian_count: number;
  avg_wait_seconds: number;
  min_green_sec: number;
  max_green_sec: number;
  amber_sec: number;
  clearance_sec: number;
  updated_at: string;
  approaches: ApproachMetric[];
}

export interface PhaseTimelineEntry {
  time: string;
  phase: string;
  duration_sec: number;
  mode: string;
}

export interface TrafficOverview {
  is_demo: boolean;
  controller_connected: boolean;
  system_status: string;
  kpis: {
    total_vehicles_detected: number;
    current_traffic_density: string;
    avg_waiting_time_sec: number;
    active_alerts: number;
  };
  primary_junction: Junction | null;
  phase_timeline: PhaseTimelineEntry[];
}

export interface SignalStateResponse {
  is_demo: boolean;
  controller_connected: boolean;
  junction: Junction;
  remaining_green_sec: number;
  safety_interlocks: {
    conflict_matrix_enforced: boolean;
    min_green_sec: number;
    max_green_sec: number;
    amber_sec: number;
    clearance_sec: number;
  };
  sequence: string[];
}

export type AlertCategory =
  | "stop_line_violation"
  | "pedestrian_crossing"
  | "high_congestion"
  | "unusual_queue"
  | "system_connection_failure"
  | "manual_emergency_priority";

export type AlertSeverity = "info" | "warning" | "danger";

export type AlertStatus = "open" | "acknowledged" | "resolved";

export interface AlertItem {
  id: string;
  junction_id: string;
  junction_name: string;
  category: AlertCategory | string;
  severity: AlertSeverity | string;
  title: string;
  description: string;
  status: AlertStatus | string;
  is_demo: boolean;
  created_at: string;
}

export interface ActivityLogItem {
  id: string;
  category: "user" | "signal" | "config" | "alert" | "system" | string;
  actor: string;
  action: string;
  details: string;
  junction_id?: string | null;
  created_at: string;
}

export interface AnalyticsTrendPoint {
  slot: string;
  vehicles: number;
  waitSec: number;
  queueM: number;
  pedestrians: number;
}

export interface AnalyticsApproachPoint {
  approach: string;
  densityPct: number;
  vehicles: number;
  avgWaitSec: number;
}

export interface PhaseDistributionPoint {
  phase: string;
  sharePct: number;
  avgDurationSec: number;
}

export interface AnalyticsResponse {
  is_demo: boolean;
  range: string;
  approach: string;
  trends: AnalyticsTrendPoint[];
  by_approach: AnalyticsApproachPoint[];
  phase_distribution: PhaseDistributionPoint[];
}

export interface ReportSummaryResponse {
  is_demo: boolean;
  date_from: string;
  date_to: string;
  summary: {
    total_observed_vehicles: number;
    mean_wait_time_sec: number;
    peak_period: string;
    total_alerts_logged: number;
    configured_junctions: number;
  };
  approaches: {
    approach: string;
    vehicles: number;
    avg_queue_m: number;
    avg_wait_sec: number;
    congestion_index: string;
  }[];
  alerts_breakdown: {
    category: string;
    count: number;
  }[];
}

export interface SystemSettingsConfig {
  data_source_mode: "demo" | "api";
  primary_junction_id: string;
  refresh_interval_sec: number;
  notify_congestion: boolean;
  notify_violations: boolean;
  notify_system_health: boolean;
  min_green_sec: number;
  max_green_sec: number;
  amber_sec: number;
  clearance_sec: number;
}

export interface DemoSimulationScenario {
  id: "balanced" | "heavy_north" | "heavy_east" | "all_high";
  label: string;
  description: string;
  activePhase: SignalPhaseId;
  greenDurationSec: number;
  pedestrianState: "WAIT" | "CROSSING" | "IDLE";
  approaches: ApproachMetric[];
}
