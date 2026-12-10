import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { readImageUpload, toImageResponse } from "@lib/image-upload";
import { upsertStreamUsers } from "@lib/stream-chat-server";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel, toAuthUser } from "@models/user-model";

type ProfileImageContext = RouteContext<"/api/users/[userId]/profile-image">;

export const GET = withErrorHandler(
  async (_request, { params }: ProfileImageContext) => {
    await authorize();

    const { userId } = await params;
    if (!isValidObjectId(userId)) throw AppError.notFound("User not found");

    const user = await UserModel.findById(userId).select("+profileImage.data");
    if (!user?.profileImage?.data) {
      throw AppError.notFound("Profile image not found");
    }

    return toImageResponse(user.profileImage);
  },
);

export const PUT = withErrorHandler(
  async (request, { params }: ProfileImageContext) => {
    const { id } = await authorize();

    const { userId } = await params;
    if (userId !== id) {
      throw AppError.forbidden("You can only change your own profile image");
    }

    const profileImage = await readImageUpload(request, "profileImage");

    const user = await UserModel.findById(id);
    if (!user) throw AppError.unauthorized("User not found");

    user.profileImage = profileImage;
    await user.save();
    await upsertStreamUsers([user], request.nextUrl.origin);

    const body = ApiResponse.ok(toAuthUser(user), "Profile image updated");
    return Response.json(body, { status: body.httpStatusCode });
  },
);
