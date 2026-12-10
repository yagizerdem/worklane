import "server-only";
import { isValidObjectId } from "mongoose";
import { AppError } from "@auxiliary/errors";
import { streamClient } from "@lib/stream-chat-server";
import { GroupModel, getGroupChannelId } from "@models/group-model";
import { InvitationModel } from "@models/invitation-model";
import {
  OrganizationModel,
  type OrganizationDocument,
} from "@models/organization-model";

export async function findOrganizationAsAdmin(
  organizationId: string,
  userId: string,
) {
  if (!isValidObjectId(organizationId)) {
    throw AppError.notFound("Organization not found");
  }

  const organization = await OrganizationModel.findById(organizationId);
  if (!organization) throw AppError.notFound("Organization not found");
  if (!organization.adminUser.equals(userId)) {
    throw AppError.forbidden(
      "Only the organization admin can change the organization",
    );
  }

  return organization;
}

const streamPageSize = 30;
const streamDeleteBatchSize = 100;

async function findDirectChannelIds(organizationId: string) {
  const cids: string[] = [];
  for (let offset = 0; ; offset += streamPageSize) {
    const { channels } = await streamClient.chat.queryChannels({
      filter_conditions: { organization_id: { $eq: organizationId } },
      limit: streamPageSize,
      offset,
    });
    cids.push(
      ...channels.flatMap(({ channel }) => (channel ? [channel.cid] : [])),
    );
    if (channels.length < streamPageSize) return cids;
  }
}

export async function deleteOrganizationWithContent(
  organization: OrganizationDocument,
) {
  const groups = await GroupModel.find({ organization: organization._id })
    .select("_id")
    .lean();
  const cids = [
    ...new Set([
      ...groups.map(({ _id }) => `messaging:${getGroupChannelId(_id)}`),
      ...(await findDirectChannelIds(organization.id)),
    ]),
  ];

  for (let index = 0; index < cids.length; index += streamDeleteBatchSize) {
    await streamClient.chat.deleteChannels({
      cids: cids.slice(index, index + streamDeleteBatchSize),
      hard_delete: true,
    });
  }

  await Promise.all([
    GroupModel.deleteMany({ organization: organization._id }),
    InvitationModel.deleteMany({ organization: organization._id }),
  ]);
  await organization.deleteOne();
}
