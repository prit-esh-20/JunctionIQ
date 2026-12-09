import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SignalPhaseId } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPhaseLabel(phase: string): string {
  switch (phase) {
    case "NS_THROUGH":
      return "North–South Green";
    case "EW_THROUGH":
      return "East–West Green";
    case "PEDESTRIAN_ALL":
      return "All-Way Pedestrian";
    case "EMERGENCY_NORTH":
      return "Manual Emergency (North)";
    case "EMERGENCY_EAST":
      return "Manual Emergency (East)";
    case "AMBER_CLEARANCE":
      return "Amber & Clearance";
    default:
      return phase.replaceAll("_", " ");
  }
}

export function validateNonConflictingPhase(
  northSouthGreen: boolean,
  eastWestGreen: boolean,
  pedestrianActive: boolean
): { valid: boolean; reason?: string } {
  if (northSouthGreen && eastWestGreen) {
    return {
      valid: false,
      reason: "Conflicting movement blocked: North–South and East–West cannot hold green simultaneously.",
    };
  }
  if (pedestrianActive && (northSouthGreen || eastWestGreen)) {
    return {
      valid: false,
      reason: "Conflicting movement blocked: All-way pedestrian phase requires all vehicle approaches at red.",
    };
  }
  return { valid: true };
}

export function getPhaseSafetySummary(phase: SignalPhaseId): string {
  switch (phase) {
    case "NS_THROUGH":
      return "North & South approaches green; East, West & Pedestrian crosswalks locked red.";
    case "EW_THROUGH":
      return "East & West approaches green; North, South & Pedestrian crosswalks locked red.";
    case "PEDESTRIAN_ALL":
      return "All four vehicle approaches held red with clearance buffer; pedestrian walk active.";
    case "EMERGENCY_NORTH":
      return "Manual priority corridor for Northbound approach; perpendicular movements locked red.";
    case "EMERGENCY_EAST":
      return "Manual priority corridor for Eastbound approach; perpendicular movements locked red.";
    case "AMBER_CLEARANCE":
      return "Transitioning interval before releasing conflicting movements.";
  }
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: "Weak" | "Fair" | "Good" | "Strong";
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: "Weak" };
  if (score === 2) return { score, label: "Fair" };
  if (score === 3) return { score, label: "Good" };
  return { score, label: "Strong" };
}
