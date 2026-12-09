import z from "zod";

export function createCreateInvitationSchema() {
  return z.object({
    organizationId: z
      .string({ error: "Organization is required" })
      .trim()
      .min(1, { error: "Organization is required" }),
    displayName: z
      .string({ error: "Display name is required" })
      .trim()
      .min(1, { error: "Display name is required" })
      .max(64, { error: "Must be at most 64 characters" }),
    description: z
      .string()
      .trim()
      .max(512, { error: "Must be at most 512 characters" })
      .optional()
      .transform((description) => description || undefined),
  });
}

export interface InvitationDto {
  id: string;
  fromUserId: string;
  destUserId: string;
  organizationId: string;
  description: string | null;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export type CreateInvitationDto = z.input<
  ReturnType<typeof createCreateInvitationSchema>
>;
