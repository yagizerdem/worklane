import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createUpdateGroupSchema } from "@dtos/group-dtos";
import { authorize } from "@lib/authorize";
import { findGroupAsAdmin, syncGroupChannel } from "@lib/group-access";
import { upsertStreamUsers } from "@lib/stream-chat-server";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { toGroupSummary } from "@models/group-model";
import { UserModel } from "@models/user-model";

type GroupContext = RouteContext<"/api/organizations/groups/[groupId]">;

const updateGroupSchema = createUpdateGroupSchema();

export const PATCH = withErrorHandler(
  async (request, { params }: GroupContext) => {
    const user = await authorize();
    const { groupId } = await params;
    const { group, organization } = await findGroupAsAdmin(groupId, user.id);

    const { name, memberIds } = await validate(
      updateGroupSchema,
      await request.json(),
    );

    const organizationUserIds = new Set([
      String(organization.adminUser),
      ...organization.members.map(String),
    ]);
    const nextMemberIds = [...new Set([user.id, ...memberIds])];
    if (nextMemberIds.some((memberId) => !organizationUserIds.has(memberId))) {
      throw AppError.badRequest("Members must belong to this organization", {
        memberIds: "Members must belong to this organization",
      });
    }

    const currentMemberIds = new Set(group.members.map(String));
    const addMemberIds = nextMemberIds.filter(
      (memberId) => !currentMemberIds.has(memberId),
    );
    const removeMemberIds = [...currentMemberIds].filter(
      (memberId) => !nextMemberIds.includes(memberId),
    );

    if (addMemberIds.length > 0) {
      const addedMembers = await UserModel.find({ _id: { $in: addMemberIds } });
      if (addedMembers.length !== addMemberIds.length) {
        throw AppError.notFound("Member not found");
      }
      await upsertStreamUsers(addedMembers, request.nextUrl.origin);
    }

    group.set({ name, members: nextMemberIds });
    await group.save();
    await syncGroupChannel(group, request.nextUrl.origin, {
      addMemberIds,
      removeMemberIds,
    });

    const body = ApiResponse.ok(toGroupSummary(group), "Group updated");
    return Response.json(body, { status: body.httpStatusCode });
  },
);
