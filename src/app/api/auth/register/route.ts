import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createRegisterSchema } from "@dtos/auth-dtos";
import { setAuthCookie } from "@lib/authorize";
import { connectDB } from "@lib/db";
import { createToken } from "@lib/jwt";
import { hashPassword } from "@lib/password";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel, toAuthUser } from "@models/user-model";

const registerSchema = createRegisterSchema();

export const POST = withErrorHandler(async (request) => {
  const { firstName, lastName, displayName, password } = await validate(
    registerSchema,
    await request.json(),
  );

  await connectDB();
  if (await UserModel.exists({ displayName })) {
    throw AppError.conflict("Display name is already taken", {
      displayName: "This display name is already taken",
    });
  }

  const user = await UserModel.create({
    firstName,
    lastName,
    displayName,
    passwordHash: await hashPassword(password),
  });

  await setAuthCookie(
    await createToken(user.id, { displayName: user.displayName }),
  );

  const body = ApiResponse.created(toAuthUser(user), "Registered");
  return Response.json(body, { status: body.httpStatusCode });
});
