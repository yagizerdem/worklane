"use client";

import { CheckIcon, HashIcon, SquareCheckBigIcon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@lib/utils";

const lanes = ["To do", "In progress", "Done"] as const;
const lastStep = 4;
const stepDurationMs = 2200;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function getLaneIndex(step: number) {
  if (step < 2) return -1;
  return Math.min(step - 2, lanes.length - 1);
}

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

export function HomeLaneDemo() {
  const [step, setStep] = useState(0);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setStep((current) => (current >= lastStep + 1 ? 0 : current + 1));
    }, stepDurationMs);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  const visibleStep = prefersReducedMotion
    ? lastStep
    : Math.min(step, lastStep);
  const laneIndex = getLaneIndex(visibleStep);
  const isDone = laneIndex === lanes.length - 1;

  return (
    <figure
      role="img"
      aria-label="A chat message in the q3-launch channel becomes a task that moves from To do to Done"
      className="w-full rounded-2xl border border-lane-mist bg-lane-surface/70 p-3 shadow-[0_24px_60px_-32px] shadow-lane-ink/40 backdrop-blur sm:p-4"
    >
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className="rounded-xl bg-lane-paper p-3 sm:p-4">
          <div className="mb-3 flex items-center gap-1.5 text-sm font-medium text-lane-ink">
            <HashIcon className="size-4 text-lane-cobalt" />
            q3-launch
          </div>
          <ul className="flex min-h-[8.5rem] flex-col gap-2.5">
            <li
              className={cn(
                "flex gap-2.5 rounded-lg p-1.5 transition-colors duration-500",
                visibleStep >= 2 && "bg-lane-amber/15",
              )}
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-lane-cobalt text-xs font-semibold text-lane-paper">
                D
              </span>
              <div className="min-w-0 text-sm">
                <p className="font-medium text-lane-ink">Deniz</p>
                <p className="text-lane-ink/75">
                  The Q3 launch deck needs a final review before Friday.
                </p>
                {visibleStep >= 2 && (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-lane-amber px-2 py-0.5 text-xs font-medium text-lane-on-amber animate-in fade-in zoom-in-95 duration-300">
                    <SquareCheckBigIcon className="size-3" />
                    Task created
                  </p>
                )}
              </div>
            </li>
            {visibleStep >= 1 && (
              <li className="flex gap-2.5 p-1.5 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-lane-amber text-xs font-semibold text-lane-on-amber">
                  A
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-medium text-lane-ink">Ali</p>
                  <p className="text-lane-ink/75">I&apos;ll take it.</p>
                </div>
              </li>
            )}
          </ul>
        </div>

        <ol className="flex flex-col">
          {lanes.map((lane, index) => (
            <li
              key={lane}
              className="flex min-h-14 items-center gap-3 border-b border-dashed border-lane-mist py-2 last:border-b-0"
            >
              <span
                className={cn(
                  "w-20 shrink-0 text-xs font-medium transition-colors duration-500 sm:w-24 sm:text-sm",
                  laneIndex === index ? "text-lane-ink" : "text-lane-ink/45",
                )}
              >
                {lane}
              </span>
              {laneIndex === index && (
                <div
                  key={`${lane}-${step}`}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-lane-mist bg-lane-surface px-3 py-2 shadow-sm animate-in fade-in slide-in-from-left-4 duration-500"
                >
                  <span
                    className={cn(
                      "truncate text-sm font-medium text-lane-ink",
                      isDone && "text-lane-ink/60 line-through",
                    )}
                  >
                    Review Q3 launch deck
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-lane-ink/60">
                    {isDone ? (
                      <CheckIcon className="size-4 text-lane-cobalt" />
                    ) : (
                      "Fri"
                    )}
                    <span className="flex size-6 items-center justify-center rounded-full bg-lane-amber text-[0.7rem] font-semibold text-lane-on-amber">
                      A
                    </span>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
