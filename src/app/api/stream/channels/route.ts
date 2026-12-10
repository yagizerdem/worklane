import { createHash } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import {
  createCreateChannelSchema,
  type StreamChannelDto,
} from "@dtos/stream-dtos";
import { authorize } from "@lib/authorize";
import { streamClient } from "@lib/stream-chat-server";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { OrganizationModel } from "@models/organization-model";
import { UserModel } from "@models/user-model";

const createChannelSchema = createCreateChannelSchema();

function createDirectChannelId(organizationId: string, userIds: string[]) {
  const key = [organizationId, ...[...userIds].sort()].join(":");
  return `dm-${createHash("sha256").update(key).digest("hex").slice(0, 40)}`;
}

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { organizationId, destMemberId } = await validate(
    createChannelSchema,
    await request.json(),
  );

  if (!isValidObjectId(organizationId)) {
    throw AppError.notFound("Organization not found");
  }
  if (!isValidObjectId(destMemberId) || destMemberId === user.id) {
    throw AppError.badRequest("Invalid destination member");
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }, { members: user.id }],
  }).lean();
  if (!organization) throw AppError.notFound("Organization not found");

  const organizationUserIds = new Set([
    String(organization.adminUser),
    ...organization.members.map(String),
  ]);
  if (!organizationUserIds.has(destMemberId)) {
    throw AppError.notFound("Member not found in this organization");
  }

  const participants = await UserModel.find({
    _id: { $in: [user.id, destMemberId] },
  });
  if (participants.length !== 2) throw AppError.notFound("Member not found");

  await streamClient.upsertUsers(
    participants.map((participant) => ({
      id: participant.id,
      name: `${participant.firstName} ${participant.lastName}`,
    })),
  );

  const channelId = createDirectChannelId(organizationId, [
    user.id,
    destMemberId,
  ]);
  const channel = streamClient.chat.channel("messaging", channelId);

  await channel.getOrCreate({
    data: {
      created_by_id: user.id,
      members: participants.map((participant) => ({
        user_id: participant.id,
      })),
      custom: { organization_id: organizationId },
    },
  });

  const body = ApiResponse.ok<StreamChannelDto>({
    type: "messaging",
    id: channelId,
  });
  return Response.json(body, { status: body.httpStatusCode });
});
