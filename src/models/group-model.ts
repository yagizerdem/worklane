import "server-only";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import type { GroupSummary } from "@dtos/group-dtos";
import { getGroupImageUrl } from "@lib/profile-image";
import { profileImageSchema, type ProfileImage } from "@models/user-model";

export interface Group {
  organization: Types.ObjectId;
  name: string;
  createdBy: Types.ObjectId;
  members: Types.ObjectId[];
  profileImage?: ProfileImage;
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new Schema<Group>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
      index: true,
    },
    profileImage: {
      type: profileImageSchema,
    },
  },
  { timestamps: true },
);

export type GroupDocument = HydratedDocument<Group>;

export const GroupModel: Model<Group> =
  (models.Group as Model<Group> | undefined) ??
  model<Group>("Group", groupSchema);

export function getGroupChannelId(groupId: Types.ObjectId | string): string {
  return `group-${String(groupId)}`;
}

export function toGroupSummary(
  group: Group & { _id: Types.ObjectId },
): GroupSummary {
  return {
    id: String(group._id),
    name: group.name,
    memberCount: group.members.length,
    memberIds: group.members.map(String),
    channelId: getGroupChannelId(group._id),
    imageUrl:
      getGroupImageUrl({
        id: String(group._id),
        updatedAt: group.updatedAt,
        profileImage: { mimeType: group.profileImage?.contentType ?? "" },
      }) ?? null,
  };
}
