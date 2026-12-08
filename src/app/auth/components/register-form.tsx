"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@app/auth/actions";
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
import { ThemeToggle } from "@components/theme-toggle";
import { BackToHomeButton } from "@app/auth/components/back-to-home-button";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);
  const errors = state?.errors;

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
        <form id="register-form" action={action}>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors?.firstName}>
                <FieldLabel htmlFor="firstName">First name</FieldLabel>
                <Input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  maxLength={64}
                  defaultValue={state?.values?.firstName}
                  aria-invalid={!!errors?.firstName}
                  required
                />
                <FieldError errors={toFieldErrors(errors?.firstName)} />
              </Field>
              <Field data-invalid={!!errors?.lastName}>
                <FieldLabel htmlFor="lastName">Last name</FieldLabel>
                <Input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  maxLength={64}
                  defaultValue={state?.values?.lastName}
                  aria-invalid={!!errors?.lastName}
                  required
                />
                <FieldError errors={toFieldErrors(errors?.lastName)} />
              </Field>
            </div>
            <Field data-invalid={!!errors?.displayName}>
              <FieldLabel htmlFor="displayName">Display name</FieldLabel>
              <Input
                id="displayName"
                name="displayName"
                autoComplete="username"
                maxLength={64}
                defaultValue={state?.values?.displayName}
                aria-invalid={!!errors?.displayName}
                required
              />
              <FieldDescription>You will use this to sign in.</FieldDescription>
              <FieldError errors={toFieldErrors(errors?.displayName)} />
            </Field>
            <Field data-invalid={!!errors?.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={!!errors?.password}
                required
              />
              <FieldError errors={toFieldErrors(errors?.password)} />
            </Field>
            <Field data-invalid={!!errors?.confirmPassword}>
              <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                aria-invalid={!!errors?.confirmPassword}
                required
              />
              <FieldError errors={toFieldErrors(errors?.confirmPassword)} />
            </Field>
            {state?.message && <FieldError>{state.message}</FieldError>}
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button
          type="submit"
          form="register-form"
          className="w-full"
          disabled={pending}
        >
          {pending ? "Creating account..." : "Create account"}
        </Button>
        <FieldDescription className="text-center">
          Already have an account? <Link href="/auth/login">Sign in</Link>
        </FieldDescription>
        <BackToHomeButton />
      </CardFooter>
    </Card>
  );
}
