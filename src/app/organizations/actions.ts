"use server";

import { isValidObjectId } from "mongoose";
import { ApiResponse, type IApiResponse } from "@auxiliary/api-response";
import type { OrganizationGroups } from "@dtos/group-dtos";
import type {
  OrganizationMemeber,
  OrganizationSummary,
} from "@dtos/organization-dtos";
import { getCurrentUser } from "@lib/authorize";
import { GroupModel, toGroupSummary } from "@models/group-model";
import {
  OrganizationModel,
  toOrganizationSummary,
} from "@models/organization-model";
import type { UserDocument } from "@models/user-model";

export async function getMyOrganizations(): Promise<
  IApiResponse<OrganizationSummary[] | null>
> {
  const currentUser = await getCurrentUser();
  if (!currentUser.isSuccess || !currentUser.data) {
    return { ...currentUser, data: null };
  }

  const user = currentUser.data;

  const organizations = await OrganizationModel.find({
    $or: [{ adminUser: user.id }, { members: user.id }],
  })
    .sort({ updatedAt: -1 })
    .lean();

  const summaries = organizations.map((organization) =>
    toOrganizationSummary(organization, user.id),
  );

  return { ...ApiResponse.ok(summaries) };
}

export async function getMembers(
  organizationId: string,
): Promise<IApiResponse<OrganizationMemeber[] | null>> {
  const currentUser = await getCurrentUser();
  if (!currentUser.isSuccess || !currentUser.data) {
    return ApiResponse.unauthorized("User not authorized");
  }

  const user = currentUser.data;

  if (!isValidObjectId(organizationId)) {
    return { ...ApiResponse.notFound("Organization not found") };
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }, { members: user.id }],
  }).populate<{ members: UserDocument[] }>({
    path: "members",
    select:
      "displayName firstName lastName profileImage.contentType createdAt updatedAt",
  });

  if (!organization) {
    return { ...ApiResponse.notFound("Organization not found") };
  }

  const members: OrganizationMemeber[] = organization.members.map((member) => {
    return {
      id: member._id.toString(),
      displayName: member.displayName,
      firstName: member.firstName,
      lastName: member.lastName,
      updatedAt: member.updatedAt.toISOString(),
      profileImage: {
        mimeType: member.profileImage?.contentType || "",
        data: member.profileImage?.data,
      },
    };
  });

  return { ...ApiResponse.ok(members) };
}

export async function getGroups(
  organizationId: string,
): Promise<IApiResponse<OrganizationGroups | null>> {
  const currentUser = await getCurrentUser();
  if (!currentUser.isSuccess || !currentUser.data) {
    return ApiResponse.unauthorized("User not authorized");
  }

  const user = currentUser.data;

  if (!isValidObjectId(organizationId)) {
    return { ...ApiResponse.notFound("Organization not found") };
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }, { members: user.id }],
  }).lean();

  if (!organization) {
    return { ...ApiResponse.notFound("Organization not found") };
  }

  const groups = await GroupModel.find({
    organization: organization._id,
    members: user.id,
  })
    .sort({ name: 1 })
    .lean();

  return {
    ...ApiResponse.ok({
      isAdmin: organization.adminUser.equals(user.id),
      groups: groups.map(toGroupSummary),
    }),
  };
}
