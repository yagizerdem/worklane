import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createLoginSchema } from "@dtos/auth-dtos";
import { setAuthCookie } from "@lib/authorize";
import { connectDB } from "@lib/db";
import { createToken } from "@lib/jwt";
import { hashPassword, verifyPassword } from "@lib/password";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel, toAuthUser } from "@models/user-model";

const loginSchema = createLoginSchema();

let dummyHash: Promise<string> | undefined;

export const POST = withErrorHandler(async (request) => {
  const { displayName, password } = await validate(
    loginSchema,
    await request.json(),
  );

  await connectDB();
  const user = await UserModel.findOne({ displayName }).select("+passwordHash");

  const isValid = await verifyPassword(
    password,
    user?.passwordHash ?? (await (dummyHash ??= hashPassword("dummy"))),
  );

  if (!user || !isValid) {
    throw AppError.unauthorized("Invalid display name or password");
  }

  await setAuthCookie(
    await createToken(user.id, { displayName: user.displayName }),
  );

  const body = ApiResponse.ok(toAuthUser(user), "Logged in");
  return Response.json(body, { status: body.httpStatusCode });
});
