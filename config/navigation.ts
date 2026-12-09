export interface NavLinkItem {
  label: string;
  href: string;
}

export const MARKETING_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Platform", href: "/#solution" },
  { label: "Features", href: "/features" },
  { label: "Technology", href: "/technology" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export interface DashboardNavItem {
  label: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "Video"
    | "GitFork"
    | "TrafficCone"
    | "BarChart3"
    | "Bell"
    | "FileText"
    | "Activity"
    | "Settings";
  badge?: string;
}

export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Live Monitoring", href: "/live-monitoring", icon: "Video" },
  { label: "Junctions", href: "/junctions", icon: "GitFork" },
  { label: "Signal Control", href: "/signal-control", icon: "TrafficCone" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  { label: "Alerts", href: "/alerts", icon: "Bell" },
  { label: "Reports", href: "/reports", icon: "FileText" },
  { label: "Activity Logs", href: "/activity", icon: "Activity" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];
