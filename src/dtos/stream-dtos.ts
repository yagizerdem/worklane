import z from "zod";

export function createCreateChannelSchema() {
  return z.object({
    organizationId: z
      .string({ error: "Organization is required" })
      .trim()
      .min(1, { error: "Organization is required" }),
    destMemberId: z
      .string({ error: "Destination member is required" })
      .trim()
      .min(1, { error: "Destination member is required" }),
  });
}

export interface StreamChannelDto {
  type: string;
  id: string;
}

export type CreateChannelDto = z.infer<
  ReturnType<typeof createCreateChannelSchema>
>;
