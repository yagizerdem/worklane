import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { readImageUpload, toImageResponse } from "@lib/image-upload";
import { findOrganizationAsAdmin } from "@lib/organization-access";
import { withErrorHandler } from "@lib/with-error-handler";
import {
  OrganizationModel,
  toOrganizationSummary,
} from "@models/organization-model";

type OrganizationImageContext =
  RouteContext<"/api/organizations/[organizationId]/image">;

export const GET = withErrorHandler(
  async (_request, { params }: OrganizationImageContext) => {
    const user = await authorize();

    const { organizationId } = await params;
    if (!isValidObjectId(organizationId)) {
      throw AppError.notFound("Organization not found");
    }

    const organization = await OrganizationModel.findOne({
      _id: organizationId,
      $or: [{ adminUser: user.id }, { members: user.id }],
    }).select("+profileImage.data");
    if (!organization?.profileImage?.data) {
      throw AppError.notFound("Organization image not found");
    }

    return toImageResponse(organization.profileImage);
  },
);

export const PUT = withErrorHandler(
  async (request, { params }: OrganizationImageContext) => {
    const user = await authorize();
    const { organizationId } = await params;
    const organization = await findOrganizationAsAdmin(organizationId, user.id);

    organization.profileImage = await readImageUpload(request, "image");
    await organization.save();

    const body = ApiResponse.ok(
      toOrganizationSummary(organization, user.id),
      "Organization image updated",
    );
    return Response.json(body, { status: body.httpStatusCode });
  },
);
