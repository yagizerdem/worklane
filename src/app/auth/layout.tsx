import { ParticlesBackground } from "@app/auth/components/particles-background";

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-12">
      <ParticlesBackground className="pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-sm">{children}</div>
    </div>
  );
}
