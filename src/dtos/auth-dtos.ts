import z from "zod";

const nameField = z
  .string()
  .trim()
  .min(1, { error: "This field is required" })
  .max(64, { error: "Must be at most 64 characters" });

export function createLoginSchema() {
  return z.object({
    displayName: nameField,
    password: z.string().min(1, { error: "Password is required" }),
  });
}

export function createRegisterSchema() {
  return z
    .object({
      firstName: nameField,
      lastName: nameField,
      displayName: nameField,
      password: z
        .string()
        .min(8, { error: "Must be at least 8 characters" })
        .max(128, { error: "Must be at most 128 characters" }),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      error: "Passwords do not match",
      path: ["confirmPassword"],
    });
}

export interface AuthUser {
  id: string;
  displayName: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export type LoginDto =z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterDto = z.infer<ReturnType<typeof createRegisterSchema>>;
