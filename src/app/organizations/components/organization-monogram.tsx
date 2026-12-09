type OrganizationMonogramProps = {
  id: string;
  name: string;
};

export function getHue(seed: string) {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return Math.abs(hash) % 360;
}

export function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const initials =
    words.length > 1 ? `${words[0][0]}${words[1][0]}` : name.slice(0, 2);
  return initials.toUpperCase();
}

export function OrganizationMonogram({ id, name }: OrganizationMonogramProps) {
  return (
    <span
      aria-hidden="true"
      style={{ "--org-hue": getHue(id) } as React.CSSProperties}
      className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[oklch(0.93_0.06_var(--org-hue))] text-sm font-semibold tracking-tight text-[oklch(0.38_0.12_var(--org-hue))] ring-1 ring-[oklch(0.85_0.08_var(--org-hue))] ring-inset dark:bg-[oklch(0.3_0.07_var(--org-hue))] dark:text-[oklch(0.9_0.08_var(--org-hue))] dark:ring-[oklch(0.4_0.08_var(--org-hue))]"
    >
      {getInitials(name)}
    </span>
  );
}
