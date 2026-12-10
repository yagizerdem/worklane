"use server";

import { isValidObjectId } from "mongoose";
import { ApiResponse, type IApiResponse } from "@auxiliary/api-response";
import type { OrganizationGroups } from "@dtos/group-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { getCurrentUser } from "@lib/authorize";
import { GroupModel, toGroupSummary } from "@models/group-model";
import { OrganizationModel } from "@models/organization-model";
import {
  organizationMemberFields,
  toOrganizationMember,
  type UserDocument,
} from "@models/user-model";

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
    select: organizationMemberFields,
  });

  if (!organization) {
    return { ...ApiResponse.notFound("Organization not found") };
  }

  return { ...ApiResponse.ok(organization.members.map(toOrganizationMember)) };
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
