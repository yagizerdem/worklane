import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel, toAuthUser } from "@models/user-model";

type ProfileImageContext = RouteContext<"/api/users/[userId]/profile-image">;

const allowedImageTypes = ["image/png", "image/jpeg", "image/webp"];
const maxImageSize = 2 * 1024 * 1024;

export const GET = withErrorHandler(
  async (_request, { params }: ProfileImageContext) => {
    await authorize();

    const { userId } = await params;
    if (!isValidObjectId(userId)) throw AppError.notFound("User not found");

    const user = await UserModel.findById(userId).select("+profileImage.data");
    if (!user?.profileImage?.data) {
      throw AppError.notFound("Profile image not found");
    }

    return new Response(new Uint8Array(user.profileImage.data), {
      headers: {
        "Content-Type": user.profileImage.contentType,
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  },
);

export const PUT = withErrorHandler(
  async (request, { params }: ProfileImageContext) => {
    const { id } = await authorize();

    const { userId } = await params;
    if (userId !== id) {
      throw AppError.forbidden("You can only change your own profile image");
    }

    const profileImage = (await request.formData()).get("profileImage");
    if (!(profileImage instanceof File) || profileImage.size === 0) {
      throw AppError.badRequest("Validation failed", {
        profileImage: "Choose an image to upload",
      });
    }
    if (!allowedImageTypes.includes(profileImage.type)) {
      throw AppError.badRequest("Validation failed", {
        profileImage: "Use a PNG, JPEG or WebP image",
      });
    }
    if (profileImage.size > maxImageSize) {
      throw AppError.badRequest("Validation failed", {
        profileImage: "Image must be 2 MB or smaller",
      });
    }

    const user = await UserModel.findById(id);
    if (!user) throw AppError.unauthorized("User not found");

    user.profileImage = {
      data: Buffer.from(await profileImage.arrayBuffer()),
      contentType: profileImage.type,
    };
    await user.save();

    const body = ApiResponse.ok(toAuthUser(user), "Profile image updated");
    return Response.json(body, { status: body.httpStatusCode });
  },
);
