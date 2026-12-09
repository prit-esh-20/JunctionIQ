import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#DADBE8] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <BrandLogo href="/" />
            <p className="max-w-xs text-sm leading-relaxed text-[#686B7D]">
              AI-powered adaptive traffic management and safety-validated intersection intelligence built for modern urban mobility prototypes.
            </p>
            <p className="text-xs font-medium text-[#9294A5]">
              Prototype Platform • Illustrative Demonstration Data
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#25283A] uppercase">Navigation</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#686B7D]">
              <li><Link href="/" className="hover:text-[#25283A]">Home</Link></li>
              <li><Link href="/features" className="hover:text-[#25283A]">Features</Link></li>
              <li><Link href="/technology" className="hover:text-[#25283A]">Technology</Link></li>
              <li><Link href="/about" className="hover:text-[#25283A]">About</Link></li>
              <li><Link href="/contact" className="hover:text-[#25283A]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#25283A] uppercase">Platform</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#686B7D]">
              <li><Link href="/login" className="hover:text-[#25283A]">Operator Login</Link></li>
              <li><Link href="/register" className="hover:text-[#25283A]">Create Account</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#25283A]">Control Dashboard</Link></li>
              <li><Link href="/live-monitoring" className="hover:text-[#25283A]">Live Monitoring</Link></li>
              <li><Link href="/signal-control" className="hover:text-[#25283A]">Signal Control</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#25283A] uppercase">Contact & Prototype Lab</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#686B7D]">
              <li>hello@junctioniq.example</li>
              <li>Mobility Systems Lab, Prototype Workspace</li>
              <li>Mon–Fri, 09:00–18:00 Local Time</li>
              <li>
                <Link href="/contact" className="font-semibold text-[#719DD6] hover:underline">
                  Send an Inquiry →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#DADBE8] pt-6 text-xs text-[#9294A5] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} JunctionIQ. All rights reserved.</p>
          <p>Prototype Notice: No live municipal signal deployments claimed; simulator figures are illustrative.</p>
        </div>
      </div>
    </footer>
  );
}
