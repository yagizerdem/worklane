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

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { organizationId } = await validate(
    createChannelSchema,
    await request.json(),
  );

  if (!isValidObjectId(organizationId)) {
    throw AppError.notFound("Organization not found");
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }, { members: user.id }],
  }).lean();
  if (!organization) throw AppError.notFound("Organization not found");

  const memberIds = [
    ...new Set([
      String(organization.adminUser),
      ...organization.members.map(String),
    ]),
  ];
  const members = await UserModel.find({ _id: { $in: memberIds } });

  await streamClient.upsertUsers(
    members.map((member) => ({
      id: member.id,
      name: `${member.firstName} ${member.lastName}`,
    })),
  );

  const channelMembers = members.map((member) => ({ user_id: member.id }));
  const channel = streamClient.chat.channel("messaging", organizationId);

  await channel.getOrCreate({
    data: {
      created_by_id: String(organization.adminUser),
      members: channelMembers,
      custom: { name: organization.name },
    },
  });
  await channel.update({ add_members: channelMembers });

  const body = ApiResponse.ok<StreamChannelDto>({
    type: "messaging",
    id: organizationId,
  });
  return Response.json(body, { status: body.httpStatusCode });
});
