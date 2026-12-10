import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createAddMemberSchema } from "@dtos/organization-dtos";
import { authorize } from "@lib/authorize";
import { findOrganizationAsAdmin } from "@lib/organization-access";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { toOrganizationSummary } from "@models/organization-model";
import { UserModel, toOrganizationMember } from "@models/user-model";

type OrganizationMembersContext =
  RouteContext<"/api/organizations/[organizationId]/members">;

const addMemberSchema = createAddMemberSchema();

export const POST = withErrorHandler(
  async (request, { params }: OrganizationMembersContext) => {
    const user = await authorize();
    const { organizationId } = await params;
    const organization = await findOrganizationAsAdmin(organizationId, user.id);

    const { userId } = await validate(addMemberSchema, await request.json());
    if (!isValidObjectId(userId)) throw AppError.notFound("User not found");

    const member = await UserModel.findById(userId);
    if (!member) throw AppError.notFound("User not found");

    if (organization.members.some((memberId) => memberId.equals(member._id))) {
      throw AppError.conflict("User is already a member");
    }

    organization.members.push(member._id);
    await organization.save();

    const body = ApiResponse.created(
      {
        member: toOrganizationMember(member),
        organization: toOrganizationSummary(organization, user.id),
      },
      "Member added",
    );
    return Response.json(body, { status: body.httpStatusCode });
  },
);
