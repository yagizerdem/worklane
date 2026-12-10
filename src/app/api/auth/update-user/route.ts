import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createUpdateUserSchema } from "@dtos/auth-dtos";
import { authorize, setAuthCookie } from "@lib/authorize";
import { createToken } from "@lib/jwt";
import { upsertStreamUsers } from "@lib/stream-chat-server";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel, toAuthUser } from "@models/user-model";

const updateUserSchema = createUpdateUserSchema();

export const PATCH = withErrorHandler(async (request) => {
  const { id } = await authorize();
  const user = await UserModel.findById(id);
  if (!user) throw AppError.unauthorized("User not found");

  const { firstName, lastName, displayName } = await validate(
    updateUserSchema,
    await request.json(),
  );

  const isDisplayNameChanged = displayName !== user.displayName;
  if (
    isDisplayNameChanged &&
    (await UserModel.exists({ displayName, _id: { $ne: user._id } }))
  ) {
    throw AppError.conflict("Display name is already taken", {
      displayName: "This display name is already taken",
    });
  }

  user.set({ firstName, lastName, displayName });
  await user.save();
  await upsertStreamUsers([user], request.nextUrl.origin);

  if (isDisplayNameChanged) {
    await setAuthCookie(
      await createToken(user.id, { displayName: user.displayName }),
    );
  }

  const body = ApiResponse.ok(toAuthUser(user), "Profile updated");
  return Response.json(body, { status: body.httpStatusCode });
});
