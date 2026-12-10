import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { syncGroupChannel } from "@lib/group-access";
import { findOrganizationAsAdmin } from "@lib/organization-access";
import { withErrorHandler } from "@lib/with-error-handler";
import { GroupModel } from "@models/group-model";
import { toOrganizationSummary } from "@models/organization-model";

type OrganizationMemberContext =
  RouteContext<"/api/organizations/[organizationId]/members/[userId]">;

export const DELETE = withErrorHandler(
  async (request, { params }: OrganizationMemberContext) => {
    const user = await authorize();
    const { organizationId, userId } = await params;
    const organization = await findOrganizationAsAdmin(organizationId, user.id);

    if (organization.adminUser.equals(userId)) {
      throw AppError.badRequest("The admin cannot be removed");
    }
    if (!organization.members.some((memberId) => memberId.equals(userId))) {
      throw AppError.notFound("Member not found");
    }

    const groups = await GroupModel.find({
      organization: organization._id,
      members: userId,
    });
    for (const group of groups) {
      group.members = group.members.filter(
        (memberId) => !memberId.equals(userId),
      );
      await group.save();
      await syncGroupChannel(group, request.nextUrl.origin, {
        removeMemberIds: [userId],
      });
    }

    organization.members = organization.members.filter(
      (memberId) => !memberId.equals(userId),
    );
    await organization.save();

    const body = ApiResponse.ok(
      toOrganizationSummary(organization, user.id),
      "Member removed",
    );
    return Response.json(body, { status: body.httpStatusCode });
  },
);
