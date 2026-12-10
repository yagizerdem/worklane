import z from "zod";

export function createUpdateGroupSchema() {
  return z.object({
    name: z
      .string({ error: "Group name is required" })
      .trim()
      .min(1, { error: "Group name is required" })
      .max(64, { error: "Must be at most 64 characters" }),
    memberIds: z
      .array(z.string().trim().min(1), { error: "Members are required" })
      .min(1, { error: "Select at least one member" }),
  });
}

export function createCreateGroupSchema() {
  return createUpdateGroupSchema().extend({
    organizationId: z
      .string({ error: "Organization is required" })
      .trim()
      .min(1, { error: "Organization is required" }),
  });
}

export interface GroupSummary {
  id: string;
  name: string;
  memberCount: number;
  memberIds: string[];
  channelId: string;
  imageUrl: string | null;
}

export interface OrganizationGroups {
  isAdmin: boolean;
  groups: GroupSummary[];
}

export type CreateGroupDto = z.input<
  ReturnType<typeof createCreateGroupSchema>
>;

export type UpdateGroupDto = z.input<
  ReturnType<typeof createUpdateGroupSchema>
>;
