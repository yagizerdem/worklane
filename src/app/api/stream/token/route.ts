import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { authorize } from "@lib/authorize";
import { createStreamToken, upsertStreamUsers } from "@lib/stream-chat-server";
import { withErrorHandler } from "@lib/with-error-handler";
import { UserModel } from "@models/user-model";

export const GET = withErrorHandler(async (request) => {
  const user = await authorize();

  const userDocument = await UserModel.findById(user.id);
  if (!userDocument) throw AppError.unauthorized("User not found");
  await upsertStreamUsers([userDocument], request.nextUrl.origin);

  const body = ApiResponse.ok({ token: createStreamToken(user.id) });
  return Response.json(body, { status: body.httpStatusCode });
});
