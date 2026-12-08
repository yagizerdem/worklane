"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { Button } from "@components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@components/ui/field";
import { Input } from "@components/ui/input";
import {
  createLoginSchema,
  type AuthUser,
  type LoginDto,
} from "@dtos/auth-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { cameraFlash, validate } from "@lib/utils";
import { useAuth } from "@providers/auth-provider";
import { ThemeToggle } from "@app/components/theme-toggle";
import { BackToHomeButton } from "@app/auth/components/back-to-home-button";
import { PasswordInput } from "@app/auth/components/password-input";
import { toFieldErrors } from "@app/auth/components/to-field-errors";

const loginSchema = createLoginSchema();

export function LoginForm() {
  const router = useRouter();
  const { setAuthUser } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);

  const loginMutation = useMutation<
    IApiResponse<AuthUser>,
    ApiErrorResponse,
    LoginDto
  >({
    mutationFn: (dto) =>
      api.post<IApiResponse<AuthUser>, LoginDto>("/auth/login", dto),
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    try {
      const dto = await validate(
        loginSchema,
        {
          displayName: String(formData.get("displayName") ?? ""),
          password: String(formData.get("password") ?? ""),
        },
        "Please fix the errors in the form.",
      );
      const response = await loginMutation.mutateAsync(dto);
      setAuthUser(response.data);
      router.push("/");
      toast.success("Successfully signed in");
      cameraFlash();
    } catch (error) {
      if (error instanceof AppError) {
        setFormErrors(error.formErrors ?? null);
        toast.error(error.message);
        return;
      }

      const body = isAxiosError<IApiResponse<FormErrors | null>>(error)
        ? error.response?.data
        : undefined;
      setFormErrors(body?.data ?? null);
      toast.error(body?.message ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <Card className="backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Welcome back to Worklane.</CardDescription>
        <CardAction>
          <ThemeToggle />
        </CardAction>
      </CardHeader>
      <CardContent>
        <form id="login-form" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!formErrors?.displayName}>
              <FieldLabel htmlFor="displayName">Display name</FieldLabel>
              <Input
                id="displayName"
                name="displayName"
                autoComplete="username"
                aria-invalid={!!formErrors?.displayName}
                required
              />
              <FieldError errors={toFieldErrors(formErrors?.displayName)} />
            </Field>
            <Field data-invalid={!!formErrors?.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                aria-invalid={!!formErrors?.password}
                required
              />
              <FieldError errors={toFieldErrors(formErrors?.password)} />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button
          type="submit"
          form="login-form"
          className="w-full"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? "Signing in..." : "Sign in"}
        </Button>
        <FieldDescription className="text-center">
          Don&apos;t have an account? <Link href="/auth/register">Sign up</Link>
        </FieldDescription>
        <BackToHomeButton />
      </CardFooter>
    </Card>
  );
}
