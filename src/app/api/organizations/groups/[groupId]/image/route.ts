import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { findGroupAsAdmin, syncGroupChannel } from "@lib/group-access";
import { readImageUpload, toImageResponse } from "@lib/image-upload";
import { withErrorHandler } from "@lib/with-error-handler";
import { GroupModel, toGroupSummary } from "@models/group-model";

type GroupImageContext =
  RouteContext<"/api/organizations/groups/[groupId]/image">;

export const GET = withErrorHandler(
  async (_request, { params }: GroupImageContext) => {
    const user = await authorize();

    const { groupId } = await params;
    if (!isValidObjectId(groupId)) throw AppError.notFound("Group not found");

    const group = await GroupModel.findOne({
      _id: groupId,
      members: user.id,
    }).select("+profileImage.data");
    if (!group?.profileImage?.data) {
      throw AppError.notFound("Group image not found");
    }

    return toImageResponse(group.profileImage);
  },
);

export const PUT = withErrorHandler(
  async (request, { params }: GroupImageContext) => {
    const user = await authorize();
    const { groupId } = await params;
    const { group } = await findGroupAsAdmin(groupId, user.id);

    group.profileImage = await readImageUpload(request, "image");
    await group.save();
    await syncGroupChannel(group, request.nextUrl.origin);

    const body = ApiResponse.ok(toGroupSummary(group), "Group image updated");
    return Response.json(body, { status: body.httpStatusCode });
  },
);
