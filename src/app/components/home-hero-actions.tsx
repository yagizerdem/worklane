"use client";

import { useRouter } from "next/navigation";

const ctaClassName =
  "inline-flex h-12 shrink-0 cursor-pointer items-center justify-center rounded-lg px-6 text-base font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function HomeHeroActions() {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => router.push("/organizations")}
        className={`${ctaClassName} bg-lane-cobalt text-lane-paper hover:bg-lane-cobalt/90`}
      >
        List Organizations
      </button>
      <button
        type="button"
        onClick={() => router.push("/auth/login")}
        className={`${ctaClassName} border border-lane-ink/20 text-lane-ink hover:bg-lane-ink/5`}
      >
        Sign in
      </button>
    </div>
  );
}
