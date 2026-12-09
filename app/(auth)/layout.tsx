import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Badge } from "@/components/ui/badge";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#E9E8F8] text-[#25283A]">
      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#686B7D] hover:text-[#25283A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to JunctionIQ Home
            </Link>
            <div className="mt-6">
              <BrandLogo href="/" />
            </div>
            <h1 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-[#25283A]">
              Traffic Operations Control Center
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#686B7D]">
              Authenticate to access junction monitoring, adaptive signal simulation, safety-checked manual overrides, alert workflows, and traffic analytics.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DADBE8] bg-white p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wide text-[#25283A] uppercase">
                Authentication Architecture
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#686B7D]">
              Connects to FastAPI JWT endpoints (<code className="font-semibold text-[#25283A]">/api/auth/*</code>). When running locally without the backend server, the seeded demo operator account can still be evaluated in offline demo mode.
            </p>
            <div className="mt-3">
              <Badge variant="peach">Demo Operator: operator@junctioniq.demo</Badge>
            </div>
          </div>
        </div>

        <main id="main-content" className="lg:col-span-7">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-[#DADBE8] bg-white p-6 shadow-[0_18px_40px_-22px_rgba(37,40,58,0.16)] sm:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
