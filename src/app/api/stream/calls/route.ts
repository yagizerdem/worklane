import { randomUUID } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createStartCallSchema, type StreamCallDto } from "@dtos/stream-dtos";
import { authorize } from "@lib/authorize";
import {
  createDirectChannelId,
  streamClient,
  upsertStreamUsers,
} from "@lib/stream-chat-server";
import { videoCallType } from "@lib/stream-video";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { GroupModel, getGroupChannelId } from "@models/group-model";
import { OrganizationModel } from "@models/organization-model";
import { UserModel } from "@models/user-model";

const startCallSchema = createStartCallSchema();

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { organizationId, kind, targetId } = await validate(
    startCallSchema,
    await request.json(),
  );

  if (!isValidObjectId(organizationId) || !isValidObjectId(targetId)) {
    throw AppError.notFound("Conversation not found");
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }, { members: user.id }],
  }).lean();
  if (!organization) throw AppError.notFound("Organization not found");

  let memberIds: string[];
  let conversationKey: string;

  if (kind === "group") {
    const group = await GroupModel.findOne({
      _id: targetId,
      organization: organization._id,
      members: user.id,
    }).lean();
    if (!group) throw AppError.notFound("Group not found");

    memberIds = group.members.map(String);
    conversationKey = getGroupChannelId(group._id);
  } else {
    const organizationUserIds = new Set([
      String(organization.adminUser),
      ...organization.members.map(String),
    ]);
    if (targetId === user.id || !organizationUserIds.has(targetId)) {
      throw AppError.notFound("Member not found in this organization");
    }

    memberIds = [user.id, targetId];
    conversationKey = createDirectChannelId(organizationId, memberIds);
  }

  const members = await UserModel.find({ _id: { $in: memberIds } });
  await upsertStreamUsers(members, request.nextUrl.origin);

  const callId = randomUUID();
  await streamClient.video.call(videoCallType, callId).getOrCreate({
    data: {
      created_by_id: user.id,
      members: members.map((member) => ({ user_id: member.id })),
      custom: {
        organization_id: organizationId,
        conversation_key: conversationKey,
      },
    },
  });

  const body = ApiResponse.created<StreamCallDto>({
    type: videoCallType,
    id: callId,
  });
  return Response.json(body, { status: body.httpStatusCode });
});
