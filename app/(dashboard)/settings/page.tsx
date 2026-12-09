"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/auth-service";
import { trafficService } from "@/services/traffic-service";

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters."),
  organization: z.string().min(2, "Organization must be at least 2 characters."),
});

const systemSchema = z
  .object({
    data_source_mode: z.enum(["demo", "api"]),
    primary_junction_id: z.string().min(1),
    refresh_interval_sec: z.coerce.number().int().min(2).max(60),
    notify_congestion: z.boolean(),
    notify_violations: z.boolean(),
    notify_system_health: z.boolean(),
    min_green_sec: z.coerce.number().int().min(5, "Min green must be >= 5s").max(45),
    max_green_sec: z.coerce.number().int().min(20, "Max green must be >= 20s").max(120),
    amber_sec: z.coerce.number().int().min(2).max(6),
    clearance_sec: z.coerce.number().int().min(1).max(5),
  })
  .refine((data) => data.min_green_sec < data.max_green_sec, {
    message: "Minimum green time must be strictly less than maximum green time.",
    path: ["max_green_sec"],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type SystemFormValues = z.infer<typeof systemSchema>;

export default function SettingsPage() {
  const { user, setUserLocal } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: ["system-settings"],
    queryFn: () => trafficService.getSettings(),
  });

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.full_name || "",
      organization: user?.organization || "",
    },
  });

  const systemForm = useForm<SystemFormValues>({
    resolver: zodResolver(systemSchema),
    defaultValues: settingsQuery.data?.data,
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        fullName: user.full_name,
        organization: user.organization,
      });
    }
  }, [user, profileForm]);

  useEffect(() => {
    if (settingsQuery.data?.data) {
      systemForm.reset(settingsQuery.data.data);
    }
  }, [settingsQuery.data, systemForm]);

  const onSaveProfile = async (values: ProfileFormValues) => {
    try {
      const updated = await authService.updateProfile(values.fullName, values.organization);
      setUserLocal(updated);
      pushToast({ variant: "success", title: "Profile updated", description: "Operator details saved." });
    } catch {
      pushToast({ variant: "danger", title: "Failed to save profile" });
    }
  };

  const onSaveSystem = async (values: SystemFormValues) => {
    try {
      const res = await trafficService.updateSettings(values);
      queryClient.invalidateQueries({ queryKey: ["system-settings"] });
      queryClient.invalidateQueries({ queryKey: ["signal-state"] });
      pushToast({
        variant: "success",
        title: "System & signal configuration saved",
        description:
          res.source === "api"
            ? "Persisted to FastAPI backend."
            : "Validated and saved in local demo state.",
      });
    } catch {
      pushToast({ variant: "danger", title: "Validation or save failed" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
          Settings &amp; Safety Bounds
        </h1>
        <p className="mt-1 text-sm text-[#686B7D]">
          Manage operator profile, telemetry source preferences, notifications, and safety-validated signal timing bounds.
        </p>
      </div>

      <DemoNoticeBanner source={settingsQuery.data?.source ?? "demo"} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Operator Profile</CardTitle>
            <CardDescription>Account identity for audit logs and reports</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
              <Input
                label="Full Name"
                required
                error={profileForm.formState.errors.fullName?.message}
                {...profileForm.register("fullName")}
              />
              <Input label="Email Address" value={user?.email || ""} disabled helperText="Account email is read-only." />
              <Input
                label="Organization"
                required
                error={profileForm.formState.errors.organization?.message}
                {...profileForm.register("organization")}
              />
              <Button type="submit" variant="primary" isLoading={profileForm.formState.isSubmitting}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* System & Signal Timing Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>System &amp; Signal Timing Configuration</CardTitle>
            <CardDescription>
              All signal intervals are validated against strict safety bounds before applying.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={systemForm.handleSubmit(onSaveSystem)} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="data-source-mode" className="text-sm font-semibold text-[#25283A]">
                    Data Source Mode
                  </label>
                  <select
                    id="data-source-mode"
                    className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
                    {...systemForm.register("data_source_mode")}
                  >
                    <option value="demo">Demonstration Simulation</option>
                    <option value="api">FastAPI Stream (Fallback Demo)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="primary-junction" className="text-sm font-semibold text-[#25283A]">
                    Primary Junction
                  </label>
                  <select
                    id="primary-junction"
                    className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3 text-sm text-[#25283A]"
                    {...systemForm.register("primary_junction_id")}
                  >
                    <option value="demo-j1">Demo Junction 01</option>
                    <option value="demo-j2">Demo Junction 02</option>
                    <option value="demo-j3">Demo Junction 03</option>
                  </select>
                </div>

                <Input
                  label="Refresh Interval (s)"
                  type="number"
                  error={systemForm.formState.errors.refresh_interval_sec?.message}
                  {...systemForm.register("refresh_interval_sec")}
                />
              </div>

              <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                <p className="mb-3 text-xs font-bold tracking-wider text-[#686B7D] uppercase">
                  Signal Safety Timing Bounds (Seconds)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Min Green Time (5–45s)"
                    type="number"
                    error={systemForm.formState.errors.min_green_sec?.message}
                    {...systemForm.register("min_green_sec")}
                  />
                  <Input
                    label="Max Green Time (20–120s)"
                    type="number"
                    error={systemForm.formState.errors.max_green_sec?.message}
                    {...systemForm.register("max_green_sec")}
                  />
                  <Input
                    label="Amber Duration (2–6s)"
                    type="number"
                    error={systemForm.formState.errors.amber_sec?.message}
                    {...systemForm.register("amber_sec")}
                  />
                  <Input
                    label="Clearance Duration (1–5s)"
                    type="number"
                    error={systemForm.formState.errors.clearance_sec?.message}
                    {...systemForm.register("clearance_sec")}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-[#25283A]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 accent-[#719DD6]" {...systemForm.register("notify_congestion")} />
                  <span>Congestion alerts</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 accent-[#719DD6]" {...systemForm.register("notify_violations")} />
                  <span>Stop-line violation alerts</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 accent-[#719DD6]" {...systemForm.register("notify_system_health")} />
                  <span>System health alerts</span>
                </label>
              </div>

              <Button type="submit" variant="primary" isLoading={systemForm.formState.isSubmitting}>
                <Save className="h-4 w-4" />
                Save Configuration
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
