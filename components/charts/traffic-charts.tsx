"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AnalyticsApproachPoint,
  AnalyticsTrendPoint,
  PhaseDistributionPoint,
} from "@/types";

const tooltipStyle = {
  backgroundColor: "#FFFFFF",
  borderColor: "#DADBE8",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#25283A",
};

export function ApproachDistributionBarChart({
  data,
}: {
  data: AnalyticsApproachPoint[];
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DADBE8" vertical={false} />
          <XAxis dataKey="approach" stroke="#686B7D" fontSize={12} tickLine={false} />
          <YAxis stroke="#686B7D" fontSize={12} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="vehicles" name="Vehicles (Demo)" fill="#8DB9F0" radius={[8, 8, 0, 0]} />
          <Bar dataKey="densityPct" name="Density %" fill="#F5B69E" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WaitingTimeTrendChart({ data }: { data: AnalyticsTrendPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="waitBlueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8DB9F0" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#8DB9F0" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#DADBE8" vertical={false} />
          <XAxis dataKey="slot" stroke="#686B7D" fontSize={12} tickLine={false} />
          <YAxis stroke="#686B7D" fontSize={12} tickLine={false} unit="s" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Area
            type="monotone"
            dataKey="waitSec"
            name="Avg Wait (s)"
            stroke="#719DD6"
            strokeWidth={2.5}
            fill="url(#waitBlueFill)"
          />
          <Line
            type="monotone"
            dataKey="queueM"
            name="Queue Length (m)"
            stroke="#F5B69E"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VehicleAndPedestrianTrendChart({
  data,
}: {
  data: AnalyticsTrendPoint[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DADBE8" vertical={false} />
          <XAxis dataKey="slot" stroke="#686B7D" fontSize={12} tickLine={false} />
          <YAxis stroke="#686B7D" fontSize={12} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Line
            type="monotone"
            dataKey="vehicles"
            name="Vehicles"
            stroke="#25283A"
            strokeWidth={2.4}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="pedestrians"
            name="Pedestrians"
            stroke="#F5B69E"
            strokeWidth={2.4}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const PHASE_COLORS = ["#8DB9F0", "#F5B69E", "#719DD6", "#25283A"];

export function PhaseDistributionChart({ data }: { data: PhaseDistributionPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="sharePct"
            nameKey="phase"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell key={entry.phase} fill={PHASE_COLORS[idx % PHASE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
