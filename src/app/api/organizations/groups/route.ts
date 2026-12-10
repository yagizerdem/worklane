import { isValidObjectId, Types } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createCreateGroupSchema } from "@dtos/group-dtos";
import { authorize } from "@lib/authorize";
import { streamClient, upsertStreamUsers } from "@lib/stream-chat-server";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import {
  GroupModel,
  getGroupChannelId,
  toGroupSummary,
} from "@models/group-model";
import { OrganizationModel } from "@models/organization-model";
import { UserModel } from "@models/user-model";

const createGroupSchema = createCreateGroupSchema();

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { organizationId, name, memberIds } = await validate(
    createGroupSchema,
    await request.json(),
  );

  if (!isValidObjectId(organizationId)) {
    throw AppError.notFound("Organization not found");
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    adminUser: user.id,
  }).lean();
  if (!organization) {
    throw AppError.forbidden("Only the organization admin can create groups");
  }

  const organizationUserIds = new Set([
    String(organization.adminUser),
    ...organization.members.map(String),
  ]);
  const groupMemberIds = [...new Set([user.id, ...memberIds])];
  if (groupMemberIds.some((memberId) => !organizationUserIds.has(memberId))) {
    throw AppError.badRequest("Members must belong to this organization", {
      memberIds: "Members must belong to this organization",
    });
  }

  const groupMembers = await UserModel.find({ _id: { $in: groupMemberIds } });
  if (groupMembers.length !== groupMemberIds.length) {
    throw AppError.notFound("Member not found");
  }

  await upsertStreamUsers(groupMembers, request.nextUrl.origin);

  const groupId = new Types.ObjectId();
  await streamClient.chat
    .channel("messaging", getGroupChannelId(groupId))
    .getOrCreate({
      data: {
        created_by_id: user.id,
        members: groupMemberIds.map((memberId) => ({ user_id: memberId })),
        custom: {
          name,
          organization_id: organizationId,
          group_id: String(groupId),
        },
      },
    });

  const group = await GroupModel.create({
    _id: groupId,
    organization: organization._id,
    name,
    createdBy: user.id,
    members: groupMemberIds,
  });

  const body = ApiResponse.created(toGroupSummary(group), "Group created");
  return Response.json(body, { status: body.httpStatusCode });
});
