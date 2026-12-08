"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

const redirectMessages: Record<string, string> = {
  unauthorized: "Sign in to continue",
};

export function AuthRedirectToast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  useEffect(() => {
    if (!reason) return;

    const message = redirectMessages[reason];
    if (message) toast.error(message, { id: `auth-redirect-${reason}` });

    router.replace(pathname);
  }, [reason, pathname, router]);

  return null;
}
