import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ href = "/", compact = false, className }: BrandLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DADBE8] bg-white shadow-xs">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="2" y="9" width="20" height="6" rx="2" fill="#E9E8F8" />
          <rect x="9" y="2" width="6" height="20" rx="2" fill="#E9E8F8" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#8DB9F0" />
          <circle cx="12" cy="5.5" r="1.5" fill="#719DD6" />
          <circle cx="18.5" cy="12" r="1.5" fill="#F5B69E" />
          <circle cx="12" cy="18.5" r="1.5" fill="#719DD6" />
          <circle cx="5.5" cy="12" r="1.5" fill="#25283A" />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline gap-0.5 text-lg font-bold tracking-tight text-[#25283A]">
          Junction<span className="text-[#719DD6]">IQ</span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex items-center rounded-lg focus-visible:outline-offset-4">
      {content}
    </Link>
  );
}
