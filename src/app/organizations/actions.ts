"use server";

import { ApiResponse, type IApiResponse } from "@auxiliary/api-response";
import type { OrganizationSummary } from "@dtos/organization-dtos";
import { getCurrentUser } from "@lib/authorize";
import {
  OrganizationModel,
  toOrganizationSummary,
} from "@models/organization-model";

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
