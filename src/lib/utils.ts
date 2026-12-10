import type { z } from "zod";
import { AppError, type FormErrors } from "@auxiliary/errors";

export { cn } from "cn";

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function validate<TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
  message = "Validation failed",
): Promise<z.output<TSchema>> {
  const result = await schema.safeParseAsync(input);

  if (result.success) return result.data;

  const formErrors: FormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.map(String).join(".") || "root";
    formErrors[key] ??= issue.message;
  }

  throw AppError.badRequest(message, formErrors);
}

export type CameraFlashConfig = {
  color?: string;
  duration?: number;
  intensity?: number;
  peakAt?: number;
  easing?: string;
  zIndex?: number;
  target?: HTMLElement;
  respectReducedMotion?: boolean;
};

const defaultConfig = {
  color: "#ffffff",
  duration: 600,
  intensity: 0.9,
  peakAt: 0.1,
  easing: "ease-out",
  zIndex: 9999,
  respectReducedMotion: true,
} satisfies Omit<CameraFlashConfig, "target">;

export function cameraFlash(config: CameraFlashConfig = {}): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();

  const {
    color,
    duration,
    intensity,
    peakAt,
    easing,
    zIndex,
    respectReducedMotion,
    target = document.body,
  } = { ...defaultConfig, ...config };

  if (
    respectReducedMotion &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return Promise.resolve();
  }

  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: target === document.body ? "fixed" : "absolute",
    inset: "0",
    background: color,
    opacity: "0",
    pointerEvents: "none",
    zIndex: String(zIndex),
  });
  target.appendChild(overlay);

  const animation = overlay.animate(
    [
      { opacity: 0, offset: 0 },
      {
        opacity: Math.min(Math.max(intensity, 0), 1),
        offset: Math.min(Math.max(peakAt, 0), 1),
      },
      { opacity: 0, offset: 1 },
    ],
    { duration, easing, fill: "forwards" },
  );

  return animation.finished
    .catch(() => undefined)
    .then(() => overlay.remove());
}
