import "server-only";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import type { OrganizationSummary } from "@dtos/organization-dtos";
import { getOrganizationImageUrl } from "@lib/profile-image";
import { profileImageSchema, type ProfileImage } from "@models/user-model";

export interface Organization {
  name: string;
  description?: string;
  adminUser: Types.ObjectId;
  members: Types.ObjectId[];
  profileImage?: ProfileImage;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<Organization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 512,
    },
    adminUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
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

export type OrganizationDocument = HydratedDocument<Organization>;

export const OrganizationModel: Model<Organization> =
  (models.Organization as Model<Organization> | undefined) ??
  model<Organization>("Organization", organizationSchema);

export function toOrganizationSummary(
  organization: Organization & { _id: Types.ObjectId },
  userId: string,
): OrganizationSummary {
  return {
    id: String(organization._id),
    name: organization.name,
    description: organization.description ?? null,
    memberCount: new Set([
      String(organization.adminUser),
      ...organization.members.map(String),
    ]).size,
    isAdmin: organization.adminUser.equals(userId),
    adminUserId: String(organization.adminUser),
    imageUrl:
      getOrganizationImageUrl({
        id: String(organization._id),
        updatedAt: organization.updatedAt,
        profileImage: {
          mimeType: organization.profileImage?.contentType ?? "",
        },
      }) ?? null,
    createdAt: organization.createdAt.toISOString(),
  };
}
