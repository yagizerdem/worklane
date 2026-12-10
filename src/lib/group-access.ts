import "server-only";
import { isValidObjectId } from "mongoose";
import { AppError } from "@auxiliary/errors";
import { getGroupImageUrl } from "@lib/profile-image";
import { streamClient } from "@lib/stream-chat-server";
import {
  GroupModel,
  getGroupChannelId,
  type GroupDocument,
} from "@models/group-model";
import { OrganizationModel } from "@models/organization-model";

export async function findGroupAsAdmin(groupId: string, userId: string) {
  if (!isValidObjectId(groupId)) throw AppError.notFound("Group not found");

  const group = await GroupModel.findById(groupId);
  if (!group) throw AppError.notFound("Group not found");

  const organization = await OrganizationModel.findOne({
    _id: group.organization,
    adminUser: userId,
  }).lean();
  if (!organization) {
    throw AppError.forbidden("Only the organization admin can manage groups");
  }

  return { group, organization };
}

type GroupChannelChanges = {
  addMemberIds?: string[];
  removeMemberIds?: string[];
};

export async function syncGroupChannel(
  group: GroupDocument,
  origin: string,
  { addMemberIds = [], removeMemberIds = [] }: GroupChannelChanges = {},
): Promise<void> {
  const channel = streamClient.chat.channel(
    "messaging",
    getGroupChannelId(group._id),
  );

  if (addMemberIds.length > 0 || removeMemberIds.length > 0) {
    await channel.update({
      add_members: addMemberIds.map((memberId) => ({ user_id: memberId })),
      remove_members: removeMemberIds,
    });
  }

  const image = getGroupImageUrl(
    {
      id: group.id,
      updatedAt: group.updatedAt,
      profileImage: { mimeType: group.profileImage?.contentType ?? "" },
    },
    origin,
  );
  await channel.updateChannelPartial({
    set: { name: group.name, ...(image && { image }) },
  });
}
