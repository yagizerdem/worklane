import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthRedirectToast } from "@app/auth/components/auth-redirect-toast";
import { LoginForm } from "@app/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <>
      <Suspense fallback={null}>
        <AuthRedirectToast />
      </Suspense>
      <LoginForm />
    </>
  );
}
