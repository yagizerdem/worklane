import "server-only";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
} from "mongoose";
import type { AuthUser } from "@dtos/auth-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";

export interface ProfileImage {
  data: Buffer;
  contentType: string;
}

export interface User {
  displayName: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  profileImage?: ProfileImage;
  createdAt: Date;
  updatedAt: Date;
}

export const profileImageSchema = new Schema<ProfileImage>(
  {
    data: { type: Buffer, required: true, select: false },
    contentType: { type: String, required: true },
  },
  { _id: false },
);

const userSchema = new Schema<User>(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    profileImage: {
      type: profileImageSchema,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete (ret as { passwordHash?: string }).passwordHash;
        return ret;
      },
    },
  },
);

export type UserDocument = HydratedDocument<User>;

export const UserModel: Model<User> =
  (models.User as Model<User> | undefined) ?? model<User>("User", userSchema);

export function toAuthUser(user: UserDocument): AuthUser {
  return {
    id: user.id,
    displayName: user.displayName,
    firstName: user.firstName,
    lastName: user.lastName,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    profileImage: {
      mimeType: user.profileImage?.contentType ?? "",
      data: user.profileImage?.data,
    },
  };
}

export const organizationMemberFields =
  "displayName firstName lastName profileImage.contentType createdAt updatedAt";

export function toOrganizationMember(user: UserDocument): OrganizationMemeber {
  return {
    id: user.id,
    displayName: user.displayName,
    firstName: user.firstName,
    lastName: user.lastName,
    updatedAt: user.updatedAt.toISOString(),
    profileImage: {
      mimeType: user.profileImage?.contentType ?? "",
      data: undefined,
    },
  };
}
