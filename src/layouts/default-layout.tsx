import { LoadingOverlay } from "@app/components/loading-overlay";
import { Toaster } from "@components/ui/sonner";
import { BaseProvider } from "@providers/base-provider";

type DefaultLayoutProps = {
  children: React.ReactNode;
};

export function DefaultLayout({ children }: DefaultLayoutProps) {
  return (
    <BaseProvider>
      <div className="flex h-full min-h-screen w-full flex-col">{children}</div>
      <Toaster position="top-right" duration={5000} />
      <LoadingOverlay />
    </BaseProvider>
  );
}
