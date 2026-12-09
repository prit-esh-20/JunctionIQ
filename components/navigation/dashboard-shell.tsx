"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  FileText,
  GitFork,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  TrafficCone,
  UserCircle2,
  Video,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { DASHBOARD_NAV_ITEMS, type DashboardNavItem } from "@/config/navigation";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<DashboardNavItem["icon"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Video,
  GitFork,
  TrafficCone,
  BarChart3,
  Bell,
  FileText,
  Activity,
  Settings,
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, authMode, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#E9E8F8] p-6">
        <div className="w-full max-w-sm rounded-2xl border border-[#DADBE8] bg-white p-6 text-center">
          <p className="text-sm font-semibold text-[#25283A]">Verifying operator session...</p>
          <p className="mt-1 text-xs text-[#686B7D]">Loading JunctionIQ Control Center</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#E9E8F8] p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#DADBE8] bg-white p-6 text-center">
          <h1 className="text-lg font-bold text-[#25283A]">Authentication Required</h1>
          <p className="mt-2 text-sm text-[#686B7D]">
            Please sign in to access the JunctionIQ operational dashboard.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/login">
              <Button variant="primary">Go to Login</Button>
            </Link>
            <Link href="/">
              <Button variant="secondary">Back Home</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-dvh bg-[#E9E8F8] text-[#25283A]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Dashboard navigation"
        className={cn(
          "no-print hidden shrink-0 flex-col border-r border-[#DADBE8] bg-white transition-all duration-200 lg:flex",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#DADBE8] px-4">
          <BrandLogo href="/" compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DADBE8] text-[#686B7D] hover:bg-[#F4F4FA] hover:text-[#25283A]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon];
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#8DB9F0]/28 text-[#25283A] shadow-2xs"
                    : "text-[#686B7D] hover:bg-[#F4F4FA] hover:text-[#25283A]",
                  collapsed && "justify-center px-0"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[#25283A]" : "text-[#686B7D]")} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#DADBE8] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#942C34] hover:bg-[#D85C65]/10",
              collapsed && "justify-center px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#25283A]/35 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            aria-label="Mobile dashboard navigation"
            className="flex h-full w-72 flex-col border-r border-[#DADBE8] bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DADBE8] pb-3">
              <BrandLogo href="/" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#686B7D] hover:bg-[#F4F4FA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {DASHBOARD_NAV_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold",
                      active ? "bg-[#8DB9F0]/28 text-[#25283A]" : "text-[#686B7D] hover:bg-[#F4F4FA]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-[#942C34] hover:bg-[#D85C65]/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DADBE8] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#DADBE8] bg-white text-[#25283A] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-[#686B7D]">{todayFormatted}</p>
            </div>
            <Badge variant={authMode === "api" ? "blue" : "peach"}>
              {authMode === "api" ? "Simulation / API Ready" : "Offline Demo Session"}
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/alerts"
              aria-label="View system alerts"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#DADBE8] bg-[#F4F4FA] text-[#25283A] hover:border-[#8DB9F0] hover:bg-white"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#F5B69E]" />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#DADBE8] bg-white px-3 text-left hover:border-[#8DB9F0]"
              >
                <UserCircle2 className="h-5 w-5 text-[#719DD6]" />
                <div className="hidden text-xs sm:block">
                  <p className="font-bold text-[#25283A]">{user?.full_name || "Operator"}</p>
                  <p className="text-[11px] text-[#686B7D]">{user?.role || "Traffic Operator"}</p>
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#DADBE8] bg-white p-2 shadow-lg">
                  <div className="border-b border-[#DADBE8] px-3 py-2 text-xs">
                    <p className="font-bold text-[#25283A]">{user?.full_name}</p>
                    <p className="truncate text-[#686B7D]">{user?.email}</p>
                  </div>
                  <Link
                    href="/settings"
                    className="mt-1 flex h-9 items-center rounded-xl px-3 text-xs font-semibold text-[#25283A] hover:bg-[#F4F4FA]"
                  >
                    Profile &amp; Settings
                  </Link>
                  <Link
                    href="/"
                    className="flex h-9 items-center rounded-xl px-3 text-xs font-semibold text-[#25283A] hover:bg-[#F4F4FA]"
                  >
                    Public Website
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-9 w-full cursor-pointer items-center rounded-xl px-3 text-left text-xs font-semibold text-[#942C34] hover:bg-[#D85C65]/10"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
