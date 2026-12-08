import type { z } from "zod";
import { AppError, type FormErrors } from "@auxiliary/errors";

export { cn } from "cn";

export async function validate<TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
  message = "Validation failed",
): Promise<z.output<TSchema>> {
  const result = await schema.safeParseAsync(input);

  if (result.success) return result.data;

  const formErrors: FormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.map(String).join(".") || "root";
    formErrors[key] ??= issue.message;
  }

  throw AppError.badRequest(message, formErrors);
}
