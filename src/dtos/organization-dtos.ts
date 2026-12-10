import z from "zod";

export function createCreateOrganizationSchema() {
  return z.object({
    name: z
      .string({ error: "Organization name is required" })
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
  adminUserId: string;
  imageUrl: string | null;
  createdAt: string;
}

export function createAddMemberSchema() {
  return z.object({
    userId: z
      .string({ error: "User is required" })
      .trim()
      .min(1, { error: "User is required" }),
  });
}

export type AddMemberDto = z.input<ReturnType<typeof createAddMemberSchema>>;

export function createUserSearchSchema() {
  return z.object({
    search: z
      .string({ error: "Search is required" })
      .trim()
      .min(1, { error: "Search is required" })
      .max(64, { error: "Search must be at most 64 characters" }),
    excludeOrganizationId: z.string().trim().optional(),
  });
}

export type CreateOrganizationDto = z.input<
  ReturnType<typeof createCreateOrganizationSchema>
>;

export const organizationRoles = ["admin", "member"] as const;

export type OrganizationRole = (typeof organizationRoles)[number];

export function createOrganizationListSchema() {
  return z.object({
    search: z
      .string()
      .trim()
      .max(64, { error: "Search must be at most 64 characters" })
      .optional(),
    role: z.enum(organizationRoles, { error: "Invalid role" }).optional(),
  });
}

export interface OrganizationPage {
  items: OrganizationSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface OrganizationMemeber {
  id: string;
  displayName: string;
  firstName: string;
  lastName: string;
  updatedAt: string;
  profileImage: {
    mimeType: string;
    data: Buffer<ArrayBufferLike> | undefined;
  };
}
