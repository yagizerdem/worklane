"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { connectDB } from "@lib/db";
import { hashPassword, verifyPassword } from "@lib/password";
import { createSession } from "@lib/session";
import { UserModel } from "@models/user-model";

const nameField = z
  .string()
  .trim()
  .min(1, { error: "This field is required." })
  .max(64, { error: "Must be at most 64 characters." });

const loginSchema = z.object({
  displayName: nameField,
  password: z.string().min(1, { error: "Password is required." }),
});

const registerSchema = z
  .object({
    firstName: nameField,
    lastName: nameField,
    displayName: nameField,
    password: z
      .string()
      .min(8, { error: "Must be at least 8 characters." })
      .max(128, { error: "Must be at most 128 characters." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type LoginFields = keyof z.infer<typeof loginSchema>;
type RegisterFields = keyof z.infer<typeof registerSchema>;

export type LoginState =
  | {
      errors?: Partial<Record<LoginFields, string[]>>;
      message?: string;
      values?: { displayName?: string };
    }
  | undefined;

export type RegisterState =
  | {
      errors?: Partial<Record<RegisterFields, string[]>>;
      message?: string;
      values?: { firstName?: string; lastName?: string; displayName?: string };
    }
  | undefined;

let dummyHash: Promise<string> | undefined;

export async function login(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const values = { displayName: String(formData.get("displayName") ?? "") };
  const result = loginSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await connectDB();
  const user = await UserModel.findOne({
    displayName: result.data.displayName,
  }).select<{ passwordHash: string }>("+passwordHash");

  const isValid = await verifyPassword(
    result.data.password,
    user?.passwordHash ?? (await (dummyHash ??= hashPassword("dummy"))),
  );

  if (!user || !isValid) {
    return { message: "Invalid display name or password.", values };
  }

  await createSession(user.id);
  redirect("/");
}

export async function register(
  _state: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const values = {
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
  };
  const result = registerSchema.safeParse({
    ...values,
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const { firstName, lastName, displayName, password } = result.data;

  await connectDB();
  if (await UserModel.exists({ displayName })) {
    return {
      errors: { displayName: ["This display name is already taken."] },
      values,
    };
  }

  const user = await UserModel.create({
    firstName,
    lastName,
    displayName,
    passwordHash: await hashPassword(password),
  });

  await createSession(user.id);
  redirect("/");
}
