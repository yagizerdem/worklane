"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@app/auth/actions";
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
import { toFieldErrors } from "@app/auth/components/to-field-errors";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);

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
        <form id="login-form" action={action}>
          <FieldGroup>
            <Field data-invalid={!!state?.errors?.displayName}>
              <FieldLabel htmlFor="displayName">Display name</FieldLabel>
              <Input
                id="displayName"
                name="displayName"
                autoComplete="username"
                defaultValue={state?.values?.displayName}
                aria-invalid={!!state?.errors?.displayName}
                required
              />
              <FieldError errors={toFieldErrors(state?.errors?.displayName)} />
            </Field>
            <Field data-invalid={!!state?.errors?.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!state?.errors?.password}
                required
              />
              <FieldError errors={toFieldErrors(state?.errors?.password)} />
            </Field>
            {state?.message && <FieldError>{state.message}</FieldError>}
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button
          type="submit"
          form="login-form"
          className="w-full"
          disabled={pending}
        >
          {pending ? "Signing in..." : "Sign in"}
        </Button>
        <FieldDescription className="text-center">
          Don&apos;t have an account? <Link href="/auth/register">Sign up</Link>
        </FieldDescription>
        <BackToHomeButton />
      </CardFooter>
    </Card>
  );
}
