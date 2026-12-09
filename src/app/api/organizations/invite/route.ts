import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createCreateInvitationSchema } from "@dtos/invitation-dtos";
import { authorize } from "@lib/authorize";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { InvitationModel, toInvitationDto } from "@models/invitation-model";
import { OrganizationModel } from "@models/organization-model";
import { UserModel } from "@models/user-model";

const createInvitationSchema = createCreateInvitationSchema();

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { organizationId, displayName, description } = await validate(
    createInvitationSchema,
    await request.json(),
  );

  if (!isValidObjectId(organizationId)) {
    throw AppError.notFound("Organization not found");
  }

  // only admin can invite members
  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    $or: [{ adminUser: user.id }],
  });
  if (!organization) throw AppError.notFound("Organization not found");

  const destUser = await UserModel.findOne({ displayName });
  if (!destUser) throw AppError.notFound("No user with this display name");

  if (
    organization.adminUser.equals(destUser._id) ||
    organization.members.some((member) => member.equals(destUser._id))
  ) {
    throw AppError.conflict("User is already a member", {
      displayName: "This user is already a member",
    });
  }

  if (
    await InvitationModel.exists({
      organization: organization._id,
      destUser: destUser._id,
      status: "pending",
    })
  ) {
    throw AppError.conflict("User already has a pending invitation", {
      displayName: "This user already has a pending invitation",
    });
  }

  const invitation = await InvitationModel.create({
    fromUser: user.id,
    destUser: destUser._id,
    organization: organization._id,
    description,
  });

  const body = ApiResponse.created(
    toInvitationDto(invitation),
    "Invitation sent",
  );
  return Response.json(body, { status: body.httpStatusCode });
});
