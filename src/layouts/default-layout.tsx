import { BaseProvider } from "@providers/base-provider";

type DefaultLayoutProps = {
  children: React.ReactNode;
};

export function DefaultLayout({ children }: DefaultLayoutProps) {
  return (
    <BaseProvider>
      <div className="flex h-full min-h-screen w-full flex-col">{children}</div>
    </BaseProvider>
  );
}
