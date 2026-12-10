import { cn } from "@lib/utils";

type AppLogoProps = {
  className?: string;
};

export function AppLogo({ className }: AppLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <defs>
        <linearGradient id="app-logo-background" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a6ef0" />
          <stop offset="1" stopColor="#1d3d9e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#app-logo-background)" />
      <rect x="12" y="15" width="32" height="8" rx="4" fill="#ffffff" />
      <rect
        x="20"
        y="28"
        width="32"
        height="8"
        rx="4"
        fill="#ffffff"
        fillOpacity="0.8"
      />
      <rect x="12" y="41" width="22" height="8" rx="4" fill="#ffffff" />
      <circle cx="45" cy="45" r="5" fill="#e9a23b" />
    </svg>
  );
}
