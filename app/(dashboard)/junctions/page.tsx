"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPhaseLabel, formatRelativeTime } from "@/lib/utils";
import { junctionService } from "@/services/junction-service";
import type { Junction } from "@/types";

export default function JunctionsPage() {
  const [search, setSearch] = useState("");
  const [densityFilter, setDensityFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string>("demo-j1");

  const junctionsQuery = useQuery({
    queryKey: ["junctions-list"],
    queryFn: () => junctionService.list(),
  });

  const junctions = useMemo(() => junctionsQuery.data?.data ?? [], [junctionsQuery.data]);

  const filtered = useMemo(() => {
    return junctions.filter((j) => {
      const matchesSearch =
        j.name.toLowerCase().includes(search.toLowerCase()) ||
        j.location.toLowerCase().includes(search.toLowerCase());
      const matchesDensity = densityFilter === "all" || j.density_level.toLowerCase() === densityFilter;
      return matchesSearch && matchesDensity;
    });
  }, [junctions, search, densityFilter]);

  const activeJunction: Junction | undefined =
    filtered.find((j) => j.id === selectedId) || filtered[0] || junctions[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
          Junction Management
        </h1>
        <p className="mt-1 text-sm text-[#686B7D]">
          Inspect configured demonstration intersections, approach metrics, and signal configurations.
        </p>
      </div>

      <DemoNoticeBanner
        source={junctionsQuery.data?.source ?? "demo"}
        label="Prototype Scope: Demo Junction 01 is the primary configured demonstration junction. Additional nodes represent synthetic SUMO / video testbench profiles."
      />

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9294A5]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search junctions by name or location..."
            aria-label="Search junctions"
            className="h-11 w-full rounded-xl border border-[#DADBE8] bg-[#F4F4FA] pr-3.5 pl-10 text-sm text-[#25283A] placeholder:text-[#9294A5] focus:border-[#719DD6] focus:bg-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="density-filter" className="text-xs font-semibold text-[#686B7D]">
            Density:
          </label>
          <select
            id="density-filter"
            value={densityFilter}
            onChange={(e) => setDensityFilter(e.target.value)}
            className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm font-medium text-[#25283A]"
          >
            <option value="all">All Levels</option>
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="elevated">Elevated</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Junction List */}
        <div className="space-y-3 lg:col-span-6">
          {junctionsQuery.isLoading ? (
            Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-36 w-full" />)
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-[#686B7D]">
                No junctions match your search filters.
              </CardContent>
            </Card>
          ) : (
            filtered.map((junction) => {
              const isSelected = activeJunction?.id === junction.id;
              return (
                <div
                  key={junction.id}
                  onClick={() => setSelectedId(junction.id)}
                  className={`cursor-pointer rounded-2xl border bg-white p-5 transition-all ${
                    isSelected
                      ? "border-[#719DD6] shadow-[0_12px_26px_-16px_rgba(113,157,214,0.45)]"
                      : "border-[#DADBE8] hover:border-[#8DB9F0]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="peach">Demo Node</Badge>
                        <Badge variant={junction.status === "simulation" ? "blue" : "neutral"}>
                          {junction.status}
                        </Badge>
                      </div>
                      <h2 className="mt-2 text-base font-bold text-[#25283A]">{junction.name}</h2>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#686B7D]">
                        <MapPin className="h-3.5 w-3.5 text-[#719DD6]" />
                        {junction.location}
                      </p>
                    </div>
                    <Badge variant={junction.density_level === "Elevated" ? "warning" : "success"}>
                      {junction.density_level} Density
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DADBE8] pt-3 text-xs">
                    <div className="flex flex-wrap gap-4 tabular-nums text-[#686B7D]">
                      <span>Phase: <strong className="text-[#25283A]">{formatPhaseLabel(junction.active_phase)}</strong></span>
                      <span>Vehicles: <strong className="text-[#25283A]">{junction.vehicle_count}</strong></span>
                      <span>Updated: {formatRelativeTime(junction.updated_at)}</span>
                    </div>
                    <Link
                      href={`/junctions/${junction.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-[#719DD6] hover:underline"
                    >
                      Inspect Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Junction Detail Panel */}
        <div className="lg:col-span-6">
          {activeJunction && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{activeJunction.name}</CardTitle>
                    <CardDescription>{activeJunction.location}</CardDescription>
                  </div>
                  <Link href={`/junctions/${activeJunction.id}`}>
                    <Button variant="primary" size="sm">
                      Full Detail Page
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Junction2DMap
                  approaches={activeJunction.approaches}
                  activePhase={activeJunction.active_phase}
                  compact
                />
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[#686B7D]">Min Green</p>
                    <p className="mt-0.5 font-bold tabular-nums text-[#25283A]">{activeJunction.min_green_sec}s</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Max Green</p>
                    <p className="mt-0.5 font-bold tabular-nums text-[#25283A]">{activeJunction.max_green_sec}s</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Amber</p>
                    <p className="mt-0.5 font-bold tabular-nums text-[#25283A]">{activeJunction.amber_sec}s</p>
                  </div>
                  <div>
                    <p className="text-[#686B7D]">Clearance</p>
                    <p className="mt-0.5 font-bold tabular-nums text-[#25283A]">{activeJunction.clearance_sec}s</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
