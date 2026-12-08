"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { PasswordInput } from "@app/auth/components/password-input";
import { toFieldErrors } from "@app/auth/components/to-field-errors";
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
  createRegisterSchema,
  type AuthUser,
  type RegisterDto,
} from "@dtos/auth-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { cameraFlash, validate } from "@lib/utils";
import { useAuth } from "@providers/auth-provider";
import { ThemeToggle } from "@app/components/theme-toggle";
import { BackToHomeButton } from "@app/auth/components/back-to-home-button";

const registerSchema = createRegisterSchema();

export function RegisterForm() {
  const router = useRouter();
  const { setAuthUser } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);

  const registerMutation = useMutation<
    IApiResponse<AuthUser>,
    ApiErrorResponse,
    RegisterDto
  >({
    mutationFn: (dto) =>
      api.post<IApiResponse<AuthUser>, RegisterDto>("/auth/register", dto),
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    if (formData.get("password") !== formData.get("confirmPassword")) {
      setFormErrors({ confirmPassword: "Passwords do not match" });
      toast.error("Please fix the errors in the form.");
      return;
    }

    try {
      const dto = await validate(
        registerSchema,
        {
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          displayName: String(formData.get("displayName") ?? ""),
          password: String(formData.get("password") ?? ""),
        },
        "Please fix the errors in the form.",
      );
      const response = await registerMutation.mutateAsync(dto);
      setAuthUser(response.data);
      router.push("/auth/login");
      toast.success("Successfully registered");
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
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>Get started with Worklane.</CardDescription>
        <CardAction>
          <ThemeToggle />
        </CardAction>
      </CardHeader>
      <CardContent>
        <form id="register-form" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={!!formErrors?.firstName}>
                <FieldLabel htmlFor="firstName">First name</FieldLabel>
                <Input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  maxLength={64}
                  aria-invalid={!!formErrors?.firstName}
                  required
                />
                <FieldError errors={toFieldErrors(formErrors?.firstName)} />
              </Field>
              <Field data-invalid={!!formErrors?.lastName}>
                <FieldLabel htmlFor="lastName">Last name</FieldLabel>
                <Input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  maxLength={64}
                  aria-invalid={!!formErrors?.lastName}
                  required
                />
                <FieldError errors={toFieldErrors(formErrors?.lastName)} />
              </Field>
            </div>
            <Field data-invalid={!!formErrors?.displayName}>
              <FieldLabel htmlFor="displayName">Display name</FieldLabel>
              <Input
                id="displayName"
                name="displayName"
                autoComplete="username"
                maxLength={64}
                aria-invalid={!!formErrors?.displayName}
                required
              />
              <FieldDescription>You will use this to sign in.</FieldDescription>
              <FieldError errors={toFieldErrors(formErrors?.displayName)} />
            </Field>
            <Field data-invalid={!!formErrors?.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={!!formErrors?.password}
                required
              />
              <FieldError errors={toFieldErrors(formErrors?.password)} />
            </Field>
            <Field data-invalid={!!formErrors?.confirmPassword}>
              <FieldLabel htmlFor="confirmPassword">
                Confirm password
              </FieldLabel>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                aria-invalid={!!formErrors?.confirmPassword}
                required
              />
              <FieldError errors={toFieldErrors(formErrors?.confirmPassword)} />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button
          type="submit"
          form="register-form"
          className="w-full"
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending
            ? "Creating account..."
            : "Create account"}
        </Button>
        <FieldDescription className="text-center">
          Already have an account? <Link href="/auth/login">Sign in</Link>
        </FieldDescription>
        <BackToHomeButton />
      </CardFooter>
    </Card>
  );
}
