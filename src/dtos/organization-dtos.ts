import z from "zod";

export function createCreateOrganizationSchema() {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { error: "Organization name is required" })
      .max(64, { error: "Must be at most 64 characters" }),
    description: z
      .string()
      .trim()
      .max(512, { error: "Must be at most 512 characters" })
      .optional()
      .transform((description) => description || undefined),
  });
}

export interface OrganizationSummary {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  isAdmin: boolean;
  createdAt: string;
}

export type CreateOrganizationDto = z.input<
  ReturnType<typeof createCreateOrganizationSchema>
>;
