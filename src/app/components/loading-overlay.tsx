"use client";

import { Spinner } from "@components/ui/spinner";
import { useApp } from "@providers/app-provider";

export function LoadingOverlay() {
  const { isLoading } = useApp();

  if (!isLoading) return null;

  return (
    <div
      aria-busy="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <Spinner className="size-10 text-white" />
    </div>
  );
}
